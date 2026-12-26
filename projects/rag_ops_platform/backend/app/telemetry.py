from collections import defaultdict
from dataclasses import dataclass, field
from time import perf_counter
from collections.abc import Callable
from time import monotonic
from datetime import UTC, datetime

import psycopg
from fastapi import HTTPException, Request, status

from app.config import settings
from app.storage.vector_store import PgVectorStore


class Telemetry:
    def __init__(self) -> None:
        self.counters = defaultdict(int)
        self.latency_totals = defaultdict(float)

    def start_timer(self) -> float:
        return perf_counter()

    def record_request(self, endpoint: str, started_at: float, token_estimate: int = 0) -> None:
        latency = perf_counter() - started_at
        self.counters[f"{endpoint}.count"] += 1
        self.latency_totals[f"{endpoint}.latency_total_s"] += latency
        self.counters["tokens.estimated_total"] += max(token_estimate, 0)

    def snapshot(self) -> dict:
        result = dict(self.counters)
        for key, total in self.latency_totals.items():
            base = key.replace(".latency_total_s", "")
            count = self.counters.get(f"{base}.count", 1)
            result[f"{base}.latency_avg_s"] = round(total / max(count, 1), 4)

        # A rough placeholder budget readout for experiment tracking.
        tokens_used = self.counters.get("tokens.estimated_total", 0)
        result["cost.estimated_usd"] = round(tokens_used * 0.000002, 4)
        return result


telemetry = Telemetry()


@dataclass
class AbuseGuard:
    clock: Callable[[], float] = monotonic
    attempts: dict[str, list[float]] = field(default_factory=lambda: defaultdict(list))
    bursts: dict[str, list[float]] = field(default_factory=dict)

    @staticmethod
    def _client_key(request: Request) -> str:
        forwarded = request.headers.get("x-forwarded-for", "")
        client_host = forwarded.rsplit(",", 1)[-1].strip() if forwarded else ""
        return client_host or (request.client.host if request.client else "unknown")

    def _check_local(self, key: str, token_estimate: int) -> None:
        now = self.clock()
        minute = [stamp for stamp in self.attempts[key] if now - stamp < 60]
        burst = [stamp for stamp in self.bursts.setdefault(key, []) if now - stamp < 5]

        if len(minute) >= settings.request_rate_limit_per_minute:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Too many requests. Wait before trying again.",
                headers={"Retry-After": "60"},
            )
        if len(burst) >= settings.request_burst_limit:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Please slow down and try again in a few seconds.",
                headers={"Retry-After": "5"},
            )
        used = telemetry.counters.get("tokens.estimated_total", 0)
        if used + token_estimate > settings.monthly_token_budget:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="The public demo token budget has been reached.",
            )

        minute.append(now)
        burst.append(now)
        self.attempts[key] = minute
        self.bursts[key] = burst

    @staticmethod
    def _shared_dsn() -> str | None:
        if settings.retrieval_backend.lower() != "pgvector" or not settings.pgvector_dsn:
            return None
        return PgVectorStore.normalize_dsn(settings.pgvector_dsn)

    @staticmethod
    def _ensure_shared_schema(conn: psycopg.Connection) -> None:
        with conn.cursor() as cur:
            cur.execute(
                """
                CREATE TABLE IF NOT EXISTS rag_abuse_limits (
                    client_key TEXT PRIMARY KEY,
                    minute_bucket BIGINT NOT NULL,
                    minute_count INTEGER NOT NULL DEFAULT 0,
                    burst_bucket BIGINT NOT NULL,
                    burst_count INTEGER NOT NULL DEFAULT 0
                )
                """
            )
            cur.execute(
                """
                CREATE TABLE IF NOT EXISTS rag_token_budgets (
                    budget_month TEXT PRIMARY KEY,
                    reserved_tokens BIGINT NOT NULL DEFAULT 0
                )
                """
            )

    def _check_shared(self, key: str, token_estimate: int) -> None:
        dsn = self._shared_dsn()
        if not dsn:
            self._check_local(key, token_estimate)
            return

        now = int(self.clock())
        minute_bucket = now // 60
        burst_bucket = now // 5
        budget_month = datetime.now(UTC).strftime("%Y-%m")
        try:
            with psycopg.connect(dsn) as conn:
                self._ensure_shared_schema(conn)
                with conn.cursor() as cur:
                    cur.execute("SELECT pg_advisory_xact_lock(hashtext(%s))", (f"rag-client:{key}",))
                    cur.execute(
                        """
                        INSERT INTO rag_abuse_limits (
                            client_key, minute_bucket, minute_count, burst_bucket, burst_count
                        ) VALUES (%s, %s, 1, %s, 1)
                        ON CONFLICT (client_key) DO UPDATE SET
                            minute_bucket = EXCLUDED.minute_bucket,
                            minute_count = CASE
                                WHEN rag_abuse_limits.minute_bucket = EXCLUDED.minute_bucket
                                THEN rag_abuse_limits.minute_count + 1 ELSE 1 END,
                            burst_bucket = EXCLUDED.burst_bucket,
                            burst_count = CASE
                                WHEN rag_abuse_limits.burst_bucket = EXCLUDED.burst_bucket
                                THEN rag_abuse_limits.burst_count + 1 ELSE 1 END
                        RETURNING minute_count, burst_count
                        """,
                        (key, minute_bucket, burst_bucket),
                    )
                    minute_count, burst_count = cur.fetchone()
                    if minute_count > settings.request_rate_limit_per_minute:
                        conn.rollback()
                        raise HTTPException(
                            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                            detail="Too many requests. Wait before trying again.",
                            headers={"Retry-After": "60"},
                        )
                    if burst_count > settings.request_burst_limit:
                        conn.rollback()
                        raise HTTPException(
                            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                            detail="Please slow down and try again in a few seconds.",
                            headers={"Retry-After": "5"},
                        )

                    cur.execute(
                        """
                        INSERT INTO rag_token_budgets (budget_month, reserved_tokens)
                        VALUES (%s, %s)
                        ON CONFLICT (budget_month) DO UPDATE SET
                            reserved_tokens = rag_token_budgets.reserved_tokens + EXCLUDED.reserved_tokens
                        RETURNING reserved_tokens
                        """,
                        (budget_month, token_estimate),
                    )
                    reserved_tokens = cur.fetchone()[0]
                    if reserved_tokens > settings.monthly_token_budget:
                        conn.rollback()
                        raise HTTPException(
                            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                            detail="The public demo token budget has been reached.",
                        )
                conn.commit()
        except psycopg.Error as exc:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Public usage controls are temporarily unavailable.",
            ) from exc

    def check(self, request: Request, token_estimate: int) -> None:
        if token_estimate > settings.max_request_token_estimate:
            raise HTTPException(
                status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                detail="Request is too large for this public demo.",
            )
        self._check_shared(self._client_key(request), token_estimate)


abuse_guard = AbuseGuard()

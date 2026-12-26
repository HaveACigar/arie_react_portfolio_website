import pytest
from fastapi.testclient import TestClient
from app.config import settings
from app.main import app
from app.telemetry import abuse_guard, telemetry
from app.storage.vector_store import PgVectorStore


client = TestClient(app)
ADMIN_KEY = "test-admin-key"
ADMIN_HEADERS = {"X-RAG-Admin-Key": ADMIN_KEY}
settings.admin_api_key = ADMIN_KEY


@pytest.fixture(autouse=True)
def reset_abuse_guard() -> None:
    abuse_guard.attempts.clear()
    abuse_guard.bursts.clear()


def test_health() -> None:
    response = client.get("/health")
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"


def test_ingest_and_ask() -> None:
    ingest_response = client.post(
        "/ingest",
        headers=ADMIN_HEADERS,
        json={
            "documents": [
                {
                    "id": "doc-1",
                    "title": "RAG Overview",
                    "source": "internal",
                    "text": "Retrieval augmented generation combines retrieval and generation for grounded responses.",
                }
            ]
        },
    )
    assert ingest_response.status_code == 200

    ask_response = client.post(
        "/ask",
        json={"question": "What is retrieval augmented generation?", "user_id": "u1", "experiment_variant": "baseline"},
    )
    assert ask_response.status_code == 200
    body = ask_response.json()
    assert body["blocked"] is False
    assert len(body["citations"]) >= 1
    assert body["evidence_strength"] in {"limited", "moderate", "strong"}
    assert 0 <= body["confidence_score"] <= 1
    assert len(body["suggested_next_steps"]) >= 1


def test_stream_and_judge_eval() -> None:
    stream_response = client.post(
        "/ask/stream",
        json={"question": "What is retrieval augmented generation?", "user_id": "u2", "experiment_variant": "baseline"},
    )
    assert stream_response.status_code == 200
    assert "event: done" in stream_response.text

    judge_response = client.post(
        "/eval/judge",
        headers=ADMIN_HEADERS,
        json={
            "cases": [
                {
                    "question": "What is retrieval augmented generation?",
                    "expected_keywords": ["retrieval", "generation"],
                }
            ]
        },
    )
    assert judge_response.status_code == 200
    summary = judge_response.json()
    assert summary["case_count"] == 1
    assert len(summary["cases"]) == 1


def test_source_filtered_retrieval() -> None:
    ingest_response = client.post(
        "/ingest",
        headers=ADMIN_HEADERS,
        json={
            "documents": [
                {
                    "id": "src-a-1",
                    "title": "Source A Doc",
                    "source": "source_a",
                    "text": "Alpha source doc discussing traffic and city infrastructure.",
                },
                {
                    "id": "src-b-1",
                    "title": "Source B Doc",
                    "source": "source_b",
                    "text": "Beta source doc discussing SEC filing revenue and assets.",
                },
            ]
        },
    )
    assert ingest_response.status_code == 200

    filtered_response = client.post(
        "/ask",
        json={
            "question": "What does this corpus say about SEC filing revenue?",
            "user_id": "u3",
            "experiment_variant": "baseline",
            "source_filters": ["source_b"],
        },
    )
    assert filtered_response.status_code == 200
    body = filtered_response.json()
    assert body["blocked"] is False
    assert len(body["citations"]) >= 1
    assert all(citation["source"] == "source_b" for citation in body["citations"])


def test_auto_route_sources_when_filters_empty() -> None:
    ingest_response = client.post(
        "/ingest",
        headers=ADMIN_HEADERS,
        json={
            "documents": [
                {
                    "id": "sec-1",
                    "title": "SEC Metrics",
                    "source": "sec_companyfacts",
                    "text": "Revenue and liabilities trends from SEC filings and balance sheet data.",
                },
                {
                    "id": "nyc-1",
                    "title": "NYC Complaints",
                    "source": "nyc_311",
                    "text": "Noise and sanitation complaints in Brooklyn and Manhattan.",
                },
            ]
        },
    )
    assert ingest_response.status_code == 200

    routed_response = client.post(
        "/ask",
        json={
            "question": "What do SEC filings indicate about revenue?",
            "user_id": "u4",
            "experiment_variant": "baseline",
            "source_filters": [],
            "auto_route_sources": True,
        },
    )
    assert routed_response.status_code == 200
    body = routed_response.json()
    assert len(body["citations"]) >= 1
    assert all(citation["source"] == "sec_companyfacts" for citation in body["citations"])
    assert body["routed_sources"] == ["sec_companyfacts"]
    assert body["applied_source_filters"] == ["sec_companyfacts"]


def test_admin_routes_require_authentication() -> None:
    routes = [
        ("/ingest", {"documents": []}),
        ("/eval/run", {"cases": []}),
        ("/eval/judge", {"cases": []}),
    ]

    for path, payload in routes:
        missing = client.post(path, json=payload)
        invalid = client.post(path, headers={"X-RAG-Admin-Key": "wrong-key"}, json=payload)
        assert missing.status_code == 401
        assert invalid.status_code == 401


def test_admin_routes_fail_closed_when_key_is_unconfigured(monkeypatch) -> None:
    monkeypatch.setattr(settings, "admin_api_key", None)

    response = client.post(
        "/ingest",
        headers=ADMIN_HEADERS,
        json={"documents": []},
    )

    assert response.status_code == 503


def test_pgvector_normalizes_sqlalchemy_dsn(monkeypatch) -> None:
    captured = {}

    def fake_ensure_schema(self) -> None:
        captured["dsn"] = self._dsn

    monkeypatch.setattr(PgVectorStore, "_ensure_schema", fake_ensure_schema)
    store = PgVectorStore(
        "postgresql+psycopg://user:password@/database?host=/cloudsql/project:region:instance",
        "documents",
    )
    assert store._dsn.startswith("postgresql://")
    assert captured["dsn"] == store._dsn

    encoded_store = PgVectorStore(
        "postgresql+psycopg://user:pass/with+symbols@/database?host=/cloudsql/project:region:instance",
        "documents",
    )
    assert "pass%2Fwith%2Bsymbols" in encoded_store._dsn
    assert "@ /database" not in encoded_store._dsn


def test_public_query_rate_limit(monkeypatch) -> None:
    abuse_guard.attempts.clear()
    abuse_guard.bursts.clear()
    monkeypatch.setattr("app.telemetry.settings.request_rate_limit_per_minute", 1)

    first = client.post(
        "/ask",
        json={"question": "What is retrieval augmented generation?", "user_id": "limit-test"},
    )
    second = client.post(
        "/ask",
        json={"question": "What is retrieval augmented generation?", "user_id": "limit-test"},
    )

    assert first.status_code == 200
    assert second.status_code == 429
    abuse_guard.attempts.clear()
    abuse_guard.bursts.clear()


def test_public_query_budget_limit(monkeypatch) -> None:
    abuse_guard.attempts.clear()
    abuse_guard.bursts.clear()
    monkeypatch.setattr("app.telemetry.settings.monthly_token_budget", 1)
    monkeypatch.setattr(telemetry, "counters", {"tokens.estimated_total": 1})

    response = client.post(
        "/ask",
        json={"question": "What is retrieval augmented generation?", "user_id": "budget-test"},
    )

    assert response.status_code == 503
    abuse_guard.attempts.clear()
    abuse_guard.bursts.clear()

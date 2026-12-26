import json
import re
import secrets

from fastapi import Depends, FastAPI, Header, HTTPException, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from app.config import settings
from app.eval.harness import run_eval
from app.eval.llm_judge import run_llm_judge_eval
from app.rag.pipeline import answer_question
from app.schemas import (
    AskRequest,
    AskResponse,
    EvalRequest,
    EvalSummary,
    IngestRequest,
    JudgeEvalRequest,
    JudgeEvalSummary,
)
from app.storage.vector_store import StoredDoc, store
from app.telemetry import abuse_guard, telemetry


app = FastAPI(title=settings.app_name)

allowed_origins = [origin.strip() for origin in settings.cors_origins.split(",") if origin.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _sse_event(event: str, payload: dict) -> str:
    return f"event: {event}\ndata: {json.dumps(payload)}\n\n"


def require_admin_api_key(x_rag_admin_key: str | None = Header(default=None)) -> None:
    if not settings.admin_api_key:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="RAG administration is not configured.",
        )
    if not x_rag_admin_key or not secrets.compare_digest(x_rag_admin_key, settings.admin_api_key):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid RAG administration key.",
        )


@app.get("/health")
def health() -> dict:
    return {"status": "ok", "environment": settings.environment}


@app.post("/ingest")
def ingest(payload: IngestRequest, _admin: None = Depends(require_admin_api_key)) -> dict:
    started = telemetry.start_timer()
    docs = [StoredDoc(id=d.id, title=d.title, source=d.source, text=d.text) for d in payload.documents]
    ingested = store.upsert(docs)
    telemetry.record_request("ingest", started, token_estimate=sum(len(d.text) // 4 for d in payload.documents))
    return {"ingested": ingested, "total_docs": store.count()}


@app.post("/ask", response_model=AskResponse)
def ask(payload: AskRequest, request: Request) -> AskResponse:
    abuse_guard.check(request, token_estimate=len(payload.question) // 4 + 1200)
    started = telemetry.start_timer()
    result = answer_question(
        payload.question,
        variant=payload.experiment_variant,
        source_filters=payload.source_filters,
        auto_route_sources=payload.auto_route_sources,
    )
    telemetry.record_request("ask", started, token_estimate=len(payload.question) // 4 + len(result.answer) // 4)
    return result


@app.post("/ask/stream")
def ask_stream(payload: AskRequest, request: Request) -> StreamingResponse:
    abuse_guard.check(request, token_estimate=len(payload.question) // 4 + 1200)
    started = telemetry.start_timer()
    result = answer_question(
        payload.question,
        variant=payload.experiment_variant,
        source_filters=payload.source_filters,
        auto_route_sources=payload.auto_route_sources,
    )
    telemetry.record_request("ask_stream", started, token_estimate=len(payload.question) // 4 + len(result.answer) // 4)

    def event_source():
        if result.blocked:
            yield _sse_event("blocked", {"reason": result.reason})
            yield _sse_event("done", {"blocked": True})
            return

        # Stream chunks with trailing whitespace preserved so the UI keeps newlines/indentation.
        for token in re.findall(r"\S+\s*", result.answer):
            yield _sse_event("token", {"text": token})

        yield _sse_event(
            "metadata",
            {
                "blocked": False,
                "citations": [citation.model_dump() for citation in result.citations],
                "routed_sources": result.routed_sources,
                "applied_source_filters": result.applied_source_filters,
                "evidence_strength": result.evidence_strength,
                "confidence_score": result.confidence_score,
                "suggested_next_steps": result.suggested_next_steps,
            },
        )
        yield _sse_event("done", {"blocked": False})

    return StreamingResponse(event_source(), media_type="text/event-stream")


@app.post("/eval/run", response_model=EvalSummary)
def run_eval_suite(payload: EvalRequest, _admin: None = Depends(require_admin_api_key)) -> EvalSummary:
    started = telemetry.start_timer()
    summary = run_eval(payload.cases)
    telemetry.record_request("eval", started)
    return summary


@app.post("/eval/judge", response_model=JudgeEvalSummary)
def run_judge_eval_suite(
    payload: JudgeEvalRequest,
    _admin: None = Depends(require_admin_api_key),
) -> JudgeEvalSummary:
    started = telemetry.start_timer()
    summary = run_llm_judge_eval(payload.cases)
    telemetry.record_request("eval_judge", started)
    return summary


@app.get("/metrics")
def metrics() -> dict:
    return telemetry.snapshot()

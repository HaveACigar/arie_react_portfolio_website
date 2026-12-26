from app.config import settings
from app.observability.tracing import traceable_op
from app.rag.generator import render_answer
from app.rag.guardrails import check_input_safety
from app.rag.source_router import route_sources
from app.schemas import AskResponse, Citation
from app.storage.vector_store import store


PATTERN_QUERY_HINTS = (
    "biggest",
    "recurring",
    "pattern",
    "trend",
    "top",
    "across",
    "compare",
    "summary",
)

UNIQUE_LIST_QUERY_HINTS = (
    "unique",
    "list",
    "all",
    "every",
)


def _select_top_k(question: str, source_filters: list[str]) -> int:
    top_k = settings.max_context_docs
    lowered = question.lower()
    has_pattern_intent = any(hint in lowered for hint in PATTERN_QUERY_HINTS)
    has_unique_list_intent = any(hint in lowered for hint in UNIQUE_LIST_QUERY_HINTS)

    if has_pattern_intent and any(source in source_filters for source in ("nyc_311", "chicago_crimes")):
        top_k = max(top_k, 14)
    elif has_pattern_intent and "sec_companyfacts" in source_filters:
        top_k = max(top_k, 8)

    if has_unique_list_intent and any(source in source_filters for source in ("nyc_311", "chicago_crimes")):
        top_k = max(top_k, 18)

    if len(source_filters) >= 2:
        top_k = max(top_k, 16)

    return min(top_k, 25)


def _build_evidence_summary(
    citations: list[Citation],
    applied_source_filters: list[str],
) -> tuple[str, float, list[str]]:
    if not citations:
        return "insufficient", 0.0, [
            "Ingest more relevant evidence or broaden the source filters.",
        ]

    unique_sources = {citation.source for citation in citations}
    mean_relevance = sum(citation.score for citation in citations) / len(citations)
    source_coverage = min(1.0, len(unique_sources) / max(len(applied_source_filters), 1))
    density = min(1.0, len(citations) / 5.0)
    confidence = round(min(1.0, (mean_relevance * 0.55) + (source_coverage * 0.25) + (density * 0.2)), 3)
    strength = "strong" if confidence >= 0.7 else "moderate" if confidence >= 0.45 else "limited"

    next_steps = []
    if "nyc_311" in unique_sources:
        next_steps.append("Compare the leading categories across a second time period before staffing changes.")
    if "chicago_crimes" in unique_sources:
        next_steps.append("Segment by district and arrest rate to avoid treating raw incident counts as risk.")
    if "sec_companyfacts" in unique_sources:
        next_steps.append("Validate direction and scale against at least two reporting periods.")
    if not next_steps:
        next_steps.append("Review the highest-scoring citations before using the answer for a decision.")

    return strength, confidence, next_steps


@traceable_op("rag-answer-question")
def answer_question(
    question: str,
    variant: str,
    source_filters: list[str] | None = None,
    auto_route_sources: bool = True,
) -> AskResponse:
    allowed, reason = check_input_safety(question)
    if not allowed:
        return AskResponse(
            answer="",
            citations=[],
            blocked=True,
            reason=reason,
            routed_sources=[],
            applied_source_filters=[],
        )

    effective_source_filters = [item for item in (source_filters or []) if item.strip()]
    routed_sources: list[str] = []
    if auto_route_sources and not effective_source_filters:
        routed_sources = route_sources(question)
        effective_source_filters = routed_sources.copy()

    top_k = _select_top_k(question, effective_source_filters)

    top_docs = store.search(
        question,
        top_k=top_k,
        source_filters=effective_source_filters,
    )
    citations: list[Citation] = []
    context_chunks: list[str] = []

    for doc, score in top_docs:
        citations.append(
            Citation(doc_id=doc.id, title=doc.title, source=doc.source, score=round(score, 4))
        )
        context_chunks.append(doc.text[:1200])

    answer = render_answer(question, context_chunks, citations, variant)
    evidence_strength, confidence_score, suggested_next_steps = _build_evidence_summary(
        citations,
        effective_source_filters,
    )
    return AskResponse(
        answer=answer,
        citations=citations,
        blocked=False,
        reason=None,
        routed_sources=routed_sources,
        applied_source_filters=effective_source_filters,
        evidence_strength=evidence_strength,
        confidence_score=confidence_score,
        suggested_next_steps=suggested_next_steps,
    )

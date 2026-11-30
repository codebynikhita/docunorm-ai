"""
DocuNorm AI — Day 43: Autonomous Ragas & TruLens Regulatory Evaluation Schemas.
Models production-grade automated RAG evaluation metrics:
Faithfulness, Answer Relevance, Context Precision, and Context Recall under German legal standards.
"""

from datetime import datetime
from uuid import UUID, uuid4

from pydantic import BaseModel, Field


class EvaluationQueryCase(BaseModel):
    query_id: str
    query: str
    regulatory_domain: str
    retrieved_contexts: list[str]
    generated_answer: str
    ground_truth_answer: str
    faithfulness_score: float = Field(..., ge=0.0, le=1.0, description="Percentage of claims entailed by retrieved context")
    answer_relevance_score: float = Field(..., ge=0.0, le=1.0, description="Semantic alignment with query intent")
    context_precision_score: float = Field(..., ge=0.0, le=1.0, description="Ground truth passage retrieval rank precision")
    context_recall_score: float = Field(..., ge=0.0, le=1.0, description="Recall ratio of mandatory statutory citations")
    hallucination_detected: bool = False
    unsupported_claims: list[str] = Field(default_factory=list)
    verified_statutory_citations: list[str] = Field(default_factory=list)


class RagasBenchmarkReport(BaseModel):
    benchmark_id: UUID = Field(default_factory=uuid4)
    evaluated_at: datetime
    total_queries_evaluated: int
    mean_faithfulness: float = Field(..., ge=0.0, le=1.0)
    mean_answer_relevance: float = Field(..., ge=0.0, le=1.0)
    mean_context_precision: float = Field(..., ge=0.0, le=1.0)
    mean_context_recall: float = Field(..., ge=0.0, le=1.0)
    hallucination_rate_pct: float = Field(..., ge=0.0, le=100.0)
    overall_rag_triad_score: float = Field(..., ge=0.0, le=100.0)
    passed_enterprise_quality_gate: bool = True
    query_cases: list[EvaluationQueryCase]
    sha256_benchmark_seal: str


class RagasEvaluationRequest(BaseModel):
    sample_size: int = Field(default=5, ge=1, le=10)
    run_live_gemini_judge: bool = False

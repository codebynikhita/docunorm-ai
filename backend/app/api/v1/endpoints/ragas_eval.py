"""
DocuNorm AI — Day 43: Autonomous Ragas & TruLens Evaluation REST Endpoints.
Evaluates production-grade RAG metrics (Faithfulness, Answer Relevance, Context Precision, Context Recall)
and provides certified DIN 5008 evaluation report exports.
"""

from fastapi import APIRouter, Response

from app.schemas.ragas_eval import RagasBenchmarkReport, RagasEvaluationRequest
from app.services.ragas_eval_engine import ragas_eval_engine

router = APIRouter(prefix="/eval/ragas", tags=["RAG Evaluation & Faithfulness Benchmark"])


@router.post(
    "/run",
    response_model=RagasBenchmarkReport,
    summary="Execute Autonomous Ragas & TruLens Evaluation Benchmark",
)
async def run_ragas_evaluation(payload: RagasEvaluationRequest | None = None) -> RagasBenchmarkReport:
    """
    Executes a formal evaluation benchmark across German banking regulatory domains,
    measuring Faithfulness, Answer Relevance, Context Precision, and Context Recall.
    """
    return ragas_eval_engine.evaluate_benchmark(payload)


@router.get(
    "/latest",
    response_model=RagasBenchmarkReport,
    summary="Get Latest Ragas Benchmark Scorecard",
)
async def get_latest_ragas_report() -> RagasBenchmarkReport:
    """
    Retrieves the latest Ragas evaluation report scorecard.
    """
    return ragas_eval_engine.get_latest_report()


@router.get(
    "/export-pdf",
    summary="Export Certified DIN 5008 RAG Evaluation Dossier PDF",
)
async def export_ragas_evaluation_pdf(
    signatory_name: str = "Dr. Johannes von Stauffenberg, Leitender Compliance-Jurist",
) -> Response:
    """
    Generates and downloads an official 2-page DIN 5008 RAG Evaluation Dossier PDF
    with cryptographic SHA-256 seal.
    """
    report = ragas_eval_engine.get_latest_report()
    pdf_path = ragas_eval_engine.generate_evaluation_pdf(report, signatory_name=signatory_name)

    with open(pdf_path, "rb") as f:
        pdf_bytes = f.read()

    clean_filename = f"RAGAS_BENCHMARK_REPORT_{report.benchmark_id.hex[:8]}.pdf"
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{clean_filename}"'},
    )

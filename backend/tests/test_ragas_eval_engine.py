"""
DocuNorm AI — Day 43: Autonomous Ragas & TruLens Evaluation Engine Test Suite.
Validates production-grade RAG metrics: Faithfulness, Answer Relevance, Context Precision,
Context Recall, Hallucination Risk, golden evaluation datasets, DIN 5008 PDF generation,
and FastAPI REST endpoints.
"""

from pathlib import Path

from fastapi.testclient import TestClient

from app.main import app
from app.schemas.ragas_eval import RagasEvaluationRequest
from app.services.ragas_eval_engine import GOLDEN_EVALUATION_DATASET, ragas_eval_engine


def test_golden_dataset_structure():
    """
    Verifies that the institutional German regulatory golden dataset contains essential
    statutory test cases covering DORA, BaFin RS 10/2026, GDPR, LkSG, and ZUGFeRD.
    """
    assert len(GOLDEN_EVALUATION_DATASET) >= 5
    domains = {item["regulatory_domain"] for item in GOLDEN_EVALUATION_DATASET}
    assert any("DORA" in d for d in domains)
    assert any("BaFin" in d for d in domains)
    assert any("GDPR" in d or "DSGVO" in d for d in domains)
    assert any("LkSG" in d for d in domains)
    assert any("ZUGFeRD" in d for d in domains)


def test_ragas_benchmark_execution():
    """
    Verifies full execution of the Ragas benchmark on the golden dataset, ensuring high faithfulness,
    context precision, context recall, and low hallucination risk.
    """
    report = ragas_eval_engine.evaluate_benchmark()

    assert report.total_queries_evaluated >= 5
    assert report.mean_faithfulness >= 0.85
    assert report.mean_answer_relevance >= 0.85
    assert report.mean_context_precision >= 0.85
    assert report.mean_context_recall >= 0.85
    assert report.hallucination_rate_pct < 15.0
    assert report.passed_enterprise_quality_gate is True
    assert len(report.sha256_benchmark_seal) == 64
    assert len(report.query_cases) == report.total_queries_evaluated

    # Check individual query evaluation fields
    for q_eval in report.query_cases:
        assert q_eval.faithfulness_score >= 0.0
        assert q_eval.answer_relevance_score >= 0.0
        assert q_eval.context_precision_score >= 0.0
        assert q_eval.context_recall_score >= 0.0
        assert len(q_eval.verified_statutory_citations) > 0


def test_custom_evaluation_request():
    """
    Verifies evaluation request with custom sample size parameter.
    """
    req = RagasEvaluationRequest(sample_size=3)
    report = ragas_eval_engine.evaluate_benchmark(req)

    assert report.total_queries_evaluated == 3
    assert report.mean_faithfulness >= 0.85
    assert report.mean_answer_relevance >= 0.85
    assert report.passed_enterprise_quality_gate is True


def test_generate_ragas_evaluation_pdf():
    """
    Verifies generation of the certified 2-page DIN 5008 Ragas Evaluation Dossier PDF.
    """
    report = ragas_eval_engine.evaluate_benchmark()
    pdf_path = ragas_eval_engine.generate_evaluation_pdf(report)

    assert isinstance(pdf_path, Path)
    assert pdf_path.exists()
    pdf_bytes = pdf_path.read_bytes()
    assert len(pdf_bytes) > 2000
    assert pdf_bytes.startswith(b"%PDF-")


def test_rest_endpoints_ragas_eval():
    """
    Verifies FastAPI REST endpoints: POST /run, GET /latest, and GET /export-pdf.
    """
    client = TestClient(app)

    # 1. Run evaluation
    run_resp = client.post("/api/v1/eval/ragas/run", json={"sample_size": 4})
    assert run_resp.status_code == 200
    data = run_resp.json()
    assert "mean_faithfulness" in data
    assert "mean_context_precision" in data
    assert "passed_enterprise_quality_gate" in data
    assert data["total_queries_evaluated"] == 4

    # 2. Get latest report
    latest_resp = client.get("/api/v1/eval/ragas/latest")
    assert latest_resp.status_code == 200
    latest_data = latest_resp.json()
    assert latest_data["sha256_benchmark_seal"] == data["sha256_benchmark_seal"]

    # 3. Export PDF
    pdf_resp = client.get("/api/v1/eval/ragas/export-pdf")
    assert pdf_resp.status_code == 200
    assert pdf_resp.headers["content-type"] == "application/pdf"
    assert "attachment; filename=" in pdf_resp.headers["content-disposition"]
    assert pdf_resp.content.startswith(b"%PDF-")

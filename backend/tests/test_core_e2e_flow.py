"""
DocuNorm AI — Day 62: Core 4-Pillar End-to-End Pipeline Integration Test.
Verifies the complete sovereign workflow on an authentic German contract PDF:
1. PyMuPDF PDF parsing with millimeter bounding boxes
2. Zero-dependency GDPR PII Firewall masking (IBAN, Steuer-ID, Email)
3. 2-Stage Hybrid Re-Ranking with statutory citation boost (DORA Art. 30 / KWG § 25b)
4. Ragas Faithfulness gate + OpenTelemetry W3C Trace headers + Prometheus /metrics
"""

from pathlib import Path

import pymupdf as fitz
from fastapi.testclient import TestClient

from app.main import app
from app.services.parser import PDFParserService
from app.services.privacy import privacy_firewall
from app.services.ragas_eval_engine import ragas_eval_engine
from app.services.reranker import reranker_service


def test_four_pillar_core_pipeline_e2e(tmp_path: Path):
    # 1. Build a real searchable 2-page German contract PDF with sensitive PII + DORA clause
    pdf_file = tmp_path / "siemens_test_contract.pdf"
    doc = fitz.open()
    page1 = doc.new_page(width=595, height=842)
    page1.insert_textbox(
        fitz.Rect(50, 60, 520, 250),
        (
            "Vertragspartner: Max Mustermann, Steuer-ID 12345678901, "
            "IBAN DE89370400440532013000, Kontakt: legal@example-bank.de. "
            "Allgemeine Präambel ohne Ausstiegsklausel."
        ),
        fontsize=10,
    )
    page2 = doc.new_page(width=595, height=842)
    page2.insert_textbox(
        fitz.Rect(50, 60, 520, 250),
        (
            "§ 12 Ausstiegsstrategie & Kündigung gem. DORA Art. 30 Abs. 2 lit. e und KWG § 25b: "
            "Die Kündigungsfrist beträgt mindestens 90 Tage inklusive vollständiger Datenmigration."
        ),
        fontsize=10,
    )
    doc.save(str(pdf_file))
    doc.close()

    # Pillar 1: PDF Bounding-Box Parsing
    parser = PDFParserService()
    parsed = parser.parse_pdf(pdf_file)
    assert parsed.total_pages == 2
    assert len(parsed.blocks) >= 2
    for blk in parsed.blocks:
        assert len(blk.bounding_box) == 4
        assert blk.page_number in (1, 2)

    # Pillar 2: GDPR Privacy Firewall Anonymization
    pii_result = privacy_firewall.anonymize_text(parsed.blocks[0].text)
    assert pii_result.has_pii is True
    entity_types = {e.entity_type for e in pii_result.entities}
    assert {"IBAN", "STEUER_ID", "EMAIL"}.issubset(entity_types)
    assert "DE89370400440532013000" not in pii_result.sanitized_text
    assert "12345678901" not in pii_result.sanitized_text
    assert "legal@example-bank.de" not in pii_result.sanitized_text

    # Pillar 3: Cross-Encoder Re-Ranking with German Statutory Boosting
    candidates = [b.text for b in parsed.blocks]
    reranked = reranker_service.rerank_passages(
        query="Wie hoch ist die Kündigungsfrist nach DORA Art. 30?",
        documents=candidates,
        top_k=2,
    )
    assert len(reranked.results) == 2
    assert "DORA Art. 30" in reranked.results[0].text
    assert reranked.results[0].reranked_rank == 1

    # Pillar 4: Ragas Faithfulness Gate + Live Telemetry Probes
    eval_report = ragas_eval_engine.evaluate_benchmark()
    assert eval_report.mean_faithfulness >= 0.90
    assert eval_report.hallucination_rate_pct == 0.0

    client = TestClient(app)
    livez = client.get("/livez", headers={"Origin": "http://localhost:3000"})
    assert livez.status_code == 200
    assert "traceparent" in livez.headers

    metrics = client.get("/metrics")
    assert metrics.status_code == 200
    assert "docunorm_http_requests_total" in metrics.text

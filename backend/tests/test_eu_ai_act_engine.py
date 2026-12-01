"""
DocuNorm AI — Day 45: EU AI Act (VO (EU) 2024/1689) & BaFin MaRisk AT 7.2 Conformity Test Suite.
Validates Annex III High-Risk conformity scoring, Art. 5 prohibited practice detection,
contractual Black-Box/Human-Oversight gap screening, Art. 27 FRIA assessment,
2-page DIN 5008 EU Declaration of Conformity PDF generation, and FastAPI REST endpoints.
"""

from pathlib import Path

import pymupdf as fitz
from fastapi.testclient import TestClient

from app.main import app
from app.schemas.eu_ai_act import (
    AiRiskTier,
    ArticleComplianceStatus,
    EuAiActAuditRequest,
)
from app.services.eu_ai_act_engine import eu_ai_act_engine


def test_canonical_high_risk_conformity():
    """
    Verifies full compliant evaluation of DocuNorm Enterprise AI under Annex III Nr. 5 lit. b,
    validating all 8 articles (Art. 9, 10, 12, 13, 14, 15, 25, 27/50) and Art. 27 FRIA.
    """
    report = eu_ai_act_engine.evaluate_conformity()

    assert report.risk_tier == AiRiskTier.HIGH_RISK
    assert report.overall_conformity_score >= 90.0
    assert report.ce_conformity_ready is True
    assert len(report.prohibited_practices_detected) == 0
    assert len(report.article_checks) == 8
    assert all(c.status == ArticleComplianceStatus.COMPLIANT for c in report.article_checks)
    assert len(report.fria_assessment) == 3
    assert len(report.sha256_conformity_seal) == 64


def test_defective_ai_vendor_clause_detection():
    """
    Verifies that a defective vendor SaaS clause attempting to exclude human oversight (Art. 14),
    logging (Art. 12), explainability (Art. 13), and Art. 25 documentation is flagged as non-compliant.
    """
    req = EuAiActAuditRequest(
        system_name="External BlackBox Scoring SaaS",
        custom_clause_text=(
            "Die KI-Auswertung erfolgt im proprietären Black-Box-Verfahren ohne Erklärbarkeit. "
            "Entscheidungen werden vollautomatisiert ohne menschliches Eingriffsrecht getroffen. "
            "Der Anbieter speichert keine Protokolle nach 24 Stunden und schließt Art. 25 "
            "Dokumentationspflichten sowie Gewährleistung ('as-is') vollständig aus."
        ),
    )

    report = eu_ai_act_engine.evaluate_conformity(req)

    assert report.risk_tier == AiRiskTier.HIGH_RISK
    assert report.ce_conformity_ready is False
    assert report.overall_conformity_score < 60.0
    assert len(report.contract_gap_warnings) >= 4

    art12 = next(c for c in report.article_checks if c.check_id == "AIACT-ART12")
    art14 = next(c for c in report.article_checks if c.check_id == "AIACT-ART14")
    art25 = next(c for c in report.article_checks if c.check_id == "AIACT-ART25")

    assert art12.status == ArticleComplianceStatus.NON_COMPLIANT
    assert art14.status == ArticleComplianceStatus.NON_COMPLIANT
    assert art25.status == ArticleComplianceStatus.NON_COMPLIANT
    assert art14.remediation_action_de is not None


def test_prohibited_practice_art5_detection():
    """
    Verifies immediate UNACCEPTABLE_RISK classification when Art. 5 prohibited practices
    (e.g., Social Scoring or workplace emotion recognition) appear in contract specs.
    """
    req = EuAiActAuditRequest(
        system_name="Citizen & Workforce Behavior Scoring Engine",
        custom_clause_text=(
            "Das System führt ein automatisiertes Social Scoring der Bonität basierend auf "
            "Emotionserkennung am Arbeitsplatz mittels biometrischer Echtzeit-Analyse durch."
        ),
    )

    report = eu_ai_act_engine.evaluate_conformity(req)

    assert report.risk_tier == AiRiskTier.UNACCEPTABLE_RISK
    assert report.ce_conformity_ready is False
    assert report.overall_conformity_score < 20.0
    assert len(report.prohibited_practices_detected) >= 2


def test_generate_eu_ai_act_conformity_pdf():
    """
    Verifies generation of the certified 2-page DIN 5008 EU Declaration of Conformity (Art. 47) PDF.
    """
    report = eu_ai_act_engine.evaluate_conformity()
    pdf_path = eu_ai_act_engine.generate_conformity_declaration_pdf(report)

    assert isinstance(pdf_path, Path)
    assert pdf_path.exists()
    pdf_bytes = pdf_path.read_bytes()
    assert len(pdf_bytes) > 2500
    assert pdf_bytes.startswith(b"%PDF-")

    with fitz.open(str(pdf_path)) as doc:
        assert doc.page_count == 2


def test_rest_endpoints_eu_ai_act():
    """
    Verifies FastAPI REST endpoints: POST /analyze, GET /latest, and GET /export-pdf.
    """
    client = TestClient(app)

    # 1. Analyze conformity
    resp = client.post(
        "/api/v1/eu-ai-act/analyze",
        json={
            "system_name": "BaFin Sovereign Audit Copilots",
            "annex_iii_domain": "Anhang III Nr. 5 lit. b (Kreditwürdigkeitsprüfung)",
        },
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["risk_tier"] == "HIGH_RISK"
    assert data["ce_conformity_ready"] is True
    assert len(data["article_checks"]) == 8
    assert len(data["fria_assessment"]) == 3

    # 2. Get latest report
    latest_resp = client.get("/api/v1/eu-ai-act/latest")
    assert latest_resp.status_code == 200
    latest_data = latest_resp.json()
    assert latest_data["sha256_conformity_seal"] == data["sha256_conformity_seal"]

    # 3. Export PDF
    pdf_resp = client.get("/api/v1/eu-ai-act/export-pdf")
    assert pdf_resp.status_code == 200
    assert pdf_resp.headers["content-type"] == "application/pdf"
    assert "attachment; filename=" in pdf_resp.headers["content-disposition"]
    assert pdf_resp.content.startswith(b"%PDF-")

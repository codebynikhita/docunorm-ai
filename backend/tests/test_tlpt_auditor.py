"""
DocuNorm AI — Day 47: DORA Art. 26–27 TLPT & TIBER-DE Test Suite.
"""

from pathlib import Path

import pymupdf as fitz
from fastapi.testclient import TestClient

from app.main import app
from app.schemas.tlpt_auditor import TlptAuditRequest, TlptReadinessStatus
from app.services.tlpt_auditor_engine import tlpt_auditor_engine


def test_compliant_tlpt_audit():
    report = tlpt_auditor_engine.audit_tlpt_readiness()
    assert report.readiness_status == TlptReadinessStatus.TLPT_CERTIFIED
    assert report.overall_tlpt_score >= 90.0
    assert report.months_until_next_mandatory_tlpt == 22
    assert len(report.checks) == 4
    assert len(report.tiber_phases) == 3
    assert len(report.sha256_tlpt_seal) == 64


def test_blocked_tlpt_on_banned_pentest_or_overdue():
    req = TlptAuditRequest(
        provider_name="Legacy Host AG",
        custom_contract_clause="Jegliche Penetrationstests sind untersagt und verboten. Kein Pooled TLPT.",
        last_tlpt_months_ago=42,
        pooled_tlpt_supported=False,
    )
    report = tlpt_auditor_engine.audit_tlpt_readiness(req)
    assert report.readiness_status == TlptReadinessStatus.BLOCKED_NON_COMPLIANT
    assert report.overall_tlpt_score < 50.0
    assert report.months_until_next_mandatory_tlpt == 0


def test_tlpt_pdf_and_rest_endpoints():
    report = tlpt_auditor_engine.audit_tlpt_readiness()
    pdf_path = tlpt_auditor_engine.generate_tlpt_pdf(report)
    assert isinstance(pdf_path, Path) and pdf_path.exists()
    with fitz.open(str(pdf_path)) as doc:
        assert doc.page_count == 2

    client = TestClient(app)
    r1 = client.post("/api/v1/tlpt/audit", json={"last_tlpt_months_ago": 10})
    assert r1.status_code == 200
    assert r1.json()["readiness_status"] == "TLPT_CERTIFIED"

    r2 = client.get("/api/v1/tlpt/latest")
    assert r2.status_code == 200
    assert r2.json()["sha256_tlpt_seal"] == r1.json()["sha256_tlpt_seal"]

    r3 = client.get("/api/v1/tlpt/export-pdf")
    assert r3.status_code == 200
    assert r3.content.startswith(b"%PDF-")

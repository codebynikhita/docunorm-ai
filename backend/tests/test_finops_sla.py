"""
DocuNorm AI — Day 51: Sovereign AI FinOps & SLA Credit Reconciliation Test Suite.
"""

from pathlib import Path

import pymupdf as fitz
from fastapi.testclient import TestClient

from app.main import app
from app.schemas.finops_sla import SlaCreditCalculationRequest
from app.services.finops_sla_engine import finops_sla_engine


def test_sla_credit_and_finops_savings_reconciliation():
    report = finops_sla_engine.reconcile()
    assert report.sla_credit_tier_pct == 25.0
    assert report.enforceable_sla_credit_eur == 30000.0
    assert report.bgb_339_delay_penalty_eur == 480.0
    assert report.total_recoverable_rebate_eur == 30480.0
    assert report.dora_termination_right_triggered is True
    assert report.total_ai_cost_saved_eur > 400.0
    assert len(report.tenant_finops_summary) == 3
    assert len(report.sha256_settlement_seal) == 64


def test_zero_credit_when_sla_met():
    req = SlaCreditCalculationRequest(
        monthly_contract_fee_eur=100000.0,
        promised_availability_pct=99.95,
        observed_availability_pct=99.98,
        critical_outage_days_delay=0,
    )
    report = finops_sla_engine.reconcile(req)
    assert report.sla_credit_tier_pct == 0.0
    assert report.total_recoverable_rebate_eur == 0.0
    assert report.dora_termination_right_triggered is False


def test_finops_pdf_and_rest_endpoints():
    report = finops_sla_engine.reconcile()
    pdf_path = finops_sla_engine.generate_finops_settlement_pdf(report)
    assert isinstance(pdf_path, Path) and pdf_path.exists()
    with fitz.open(str(pdf_path)) as doc:
        assert doc.page_count == 2

    client = TestClient(app)
    r1 = client.post(
        "/api/v1/finops-sla/reconcile",
        json={"observed_availability_pct": 98.8, "monthly_contract_fee_eur": 100000.0},
    )
    assert r1.status_code == 200
    assert r1.json()["sla_credit_tier_pct"] == 40.0
    assert r1.json()["dora_termination_right_triggered"] is True

    r2 = client.get("/api/v1/finops-sla/latest")
    assert r2.status_code == 200
    assert r2.json()["sha256_settlement_seal"] == r1.json()["sha256_settlement_seal"]

    r3 = client.get("/api/v1/finops-sla/export-pdf")
    assert r3.status_code == 200
    assert r3.content.startswith(b"%PDF-")

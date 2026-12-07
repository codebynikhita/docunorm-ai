"""
DocuNorm AI — Day 48: Sovereign Encryption Governance, HSM BYOK/HYOK & Schrems TIA Test Suite.
"""

from pathlib import Path

import pymupdf as fitz
from fastapi.testclient import TestClient

from app.main import app
from app.schemas.crypto_governance import (
    CryptoGovernanceRequest,
    KeyCustodyModel,
    TransferComplianceGrade,
)
from app.services.crypto_governance_engine import crypto_governance_engine


def test_sovereign_eu_hyok_exempt():
    report = crypto_governance_engine.audit_crypto_governance()
    assert report.transfer_grade == TransferComplianceGrade.SOVEREIGN_EXEMPT
    assert report.sovereignty_score == 99.0
    assert report.cloud_act_subpoena_immune is True
    assert all(c.bsi_tr_02102_compliant for c in report.cipher_audits)
    assert len(report.sha256_crypto_seal) == 64


def test_us_cloud_act_vendor_keys_blocked():
    req = CryptoGovernanceRequest(
        cloud_region="us-east-1 Virginia",
        key_custody=KeyCustodyModel.VENDOR_MANAGED_KEYS,
        parent_company_jurisdiction="USA (18 U.S.C. § 2713 CLOUD Act)",
        encryption_at_rest="RSA-1024 + 3DES",
        encryption_in_transit="TLS 1.1",
        motion_to_quash_covenant=False,
    )
    report = crypto_governance_engine.audit_crypto_governance(req)
    assert report.transfer_grade == TransferComplianceGrade.SCHREMS_BLOCKED
    assert report.cloud_act_subpoena_immune is False
    assert report.sovereignty_score < 30.0


def test_us_vendor_with_eu_hsm_byok_and_quash_tia_protected():
    req = CryptoGovernanceRequest(
        cloud_region="Frankfurt (eu-central-1)",
        key_custody=KeyCustodyModel.EU_HSM_BYOK,
        parent_company_jurisdiction="US Hyperscaler Subsidiary (CLOUD Act Exposure)",
        motion_to_quash_covenant=True,
    )
    report = crypto_governance_engine.audit_crypto_governance(req)
    assert report.transfer_grade == TransferComplianceGrade.TIA_PROTECTED
    assert report.cloud_act_subpoena_immune is True
    assert report.sovereignty_score >= 90.0


def test_crypto_pdf_and_rest_endpoints():
    report = crypto_governance_engine.audit_crypto_governance()
    pdf_path = crypto_governance_engine.generate_crypto_tia_pdf(report)
    assert isinstance(pdf_path, Path) and pdf_path.exists()
    with fitz.open(str(pdf_path)) as doc:
        assert doc.page_count == 2

    client = TestClient(app)
    r1 = client.post("/api/v1/crypto-governance/audit", json={"key_custody": "SOVEREIGN_EU_HYOK"})
    assert r1.status_code == 200
    assert r1.json()["transfer_grade"] == "SOVEREIGN_EXEMPT"

    r2 = client.get("/api/v1/crypto-governance/latest")
    assert r2.status_code == 200
    assert r2.json()["sha256_crypto_seal"] == r1.json()["sha256_crypto_seal"]

    r3 = client.get("/api/v1/crypto-governance/export-pdf")
    assert r3.status_code == 200
    assert r3.content.startswith(b"%PDF-")

"""
DocuNorm AI — Day 50: BSI C5:2020 Type II & Gaia-X Sovereign Cloud Test Suite.
"""

from pathlib import Path

import pymupdf as fitz
from fastapi.testclient import TestClient

from app.main import app
from app.schemas.bsi_c5 import BsiC5AuditRequest, SovereigntyTier
from app.services.bsi_c5_engine import bsi_c5_engine


def test_gaia_x_sovereign_infrastructure():
    report = bsi_c5_engine.audit_infrastructure()
    assert report.sovereignty_tier == SovereigntyTier.GAIA_X_SOVEREIGN
    assert report.overall_c5_score == 100.0
    assert report.isae_3000_valid is True
    assert report.gaia_x_compliant is True
    assert len(report.domains) == 6
    assert len(report.sha256_c5_seal) == 64


def test_non_sovereign_missing_c5_attestation():
    req = BsiC5AuditRequest(
        provider_name="Unverified Offshore Host",
        datacenter_location="us-west-2 Oregon",
        has_valid_c5_type_ii=False,
        eu_only_control_plane=False,
        rto_minutes=240,
        rpo_minutes=120,
    )
    report = bsi_c5_engine.audit_infrastructure(req)
    assert report.sovereignty_tier == SovereigntyTier.NON_SOVEREIGN_RISK
    assert report.overall_c5_score < 60.0
    assert report.gaia_x_compliant is False


def test_bsi_c5_pdf_and_rest_endpoints():
    report = bsi_c5_engine.audit_infrastructure()
    pdf_path = bsi_c5_engine.generate_c5_certificate_pdf(report)
    assert isinstance(pdf_path, Path) and pdf_path.exists()
    with fitz.open(str(pdf_path)) as doc:
        assert doc.page_count == 2

    client = TestClient(app)
    r1 = client.post("/api/v1/bsi-c5/audit", json={"rto_minutes": 10})
    assert r1.status_code == 200
    assert r1.json()["sovereignty_tier"] == "GAIA_X_SOVEREIGN"

    r2 = client.get("/api/v1/bsi-c5/latest")
    assert r2.status_code == 200
    assert r2.json()["sha256_c5_seal"] == r1.json()["sha256_c5_seal"]

    r3 = client.get("/api/v1/bsi-c5/export-pdf")
    assert r3.status_code == 200
    assert r3.content.startswith(b"%PDF-")

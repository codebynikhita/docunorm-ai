"""
DocuNorm AI — Day 48: Sovereign Encryption Governance, HSM BYOK/HYOK & Schrems TIA REST Endpoints.
"""

from fastapi import APIRouter, Response

from app.schemas.crypto_governance import (
    CryptoGovernanceReport,
    CryptoGovernanceRequest,
)
from app.services.crypto_governance_engine import crypto_governance_engine

router = APIRouter(prefix="/crypto-governance", tags=["BSI TR-02102-1 & Schrems TIA"])


@router.post("/audit", response_model=CryptoGovernanceReport, summary="Run BSI TR-02102-1 & Schrems TIA Crypto Audit")
async def audit_crypto_governance(payload: CryptoGovernanceRequest | None = None) -> CryptoGovernanceReport:
    return crypto_governance_engine.audit_crypto_governance(payload)


@router.get("/latest", response_model=CryptoGovernanceReport, summary="Get Latest Crypto Governance & TIA Report")
async def get_latest_crypto_governance() -> CryptoGovernanceReport:
    return crypto_governance_engine.get_latest_report()


@router.get("/export-pdf", summary="Export DIN 5008 BSI TR-02102-1 & Schrems TIA PDF")
async def export_crypto_tia_pdf(
    signatory_name: str = "Dr. Felix Graf von Hardenberg, Chief Cryptographic Officer",
) -> Response:
    report = crypto_governance_engine.get_latest_report()
    pdf_path = crypto_governance_engine.generate_crypto_tia_pdf(report, signatory_name=signatory_name)
    with open(pdf_path, "rb") as f:
        pdf_bytes = f.read()
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename={pdf_path.name}"},
    )

"""
DocuNorm AI — Day 50: BSI C5:2020 Type II & Gaia-X Sovereign Cloud REST Endpoints.
"""

from fastapi import APIRouter, Response

from app.schemas.bsi_c5 import BsiC5AuditReport, BsiC5AuditRequest
from app.services.bsi_c5_engine import bsi_c5_engine

router = APIRouter(prefix="/bsi-c5", tags=["BSI C5 Type II & Gaia-X Sovereignty"])


@router.post("/audit", response_model=BsiC5AuditReport, summary="Run BSI C5 Type II & Gaia-X Cloud Sovereignty Audit")
async def audit_bsi_c5(payload: BsiC5AuditRequest | None = None) -> BsiC5AuditReport:
    return bsi_c5_engine.audit_infrastructure(payload)


@router.get("/latest", response_model=BsiC5AuditReport, summary="Get Latest BSI C5 Sovereignty Scorecard")
async def get_latest_bsi_c5() -> BsiC5AuditReport:
    return bsi_c5_engine.get_latest_report()


@router.get("/export-pdf", summary="Export DIN 5008 BSI C5 Type II Sovereignty Certificate PDF")
async def export_bsi_c5_pdf(
    signatory_name: str = "Dipl.-Inform. Lukas Weber, Lead Sovereign Cloud Architect",
) -> Response:
    report = bsi_c5_engine.get_latest_report()
    pdf_path = bsi_c5_engine.generate_c5_certificate_pdf(report, signatory_name=signatory_name)
    with open(pdf_path, "rb") as f:
        pdf_bytes = f.read()
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename={pdf_path.name}"},
    )

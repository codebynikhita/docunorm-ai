"""
DocuNorm AI — Day 47: DORA Art. 26–27 TLPT & TIBER-DE REST Endpoints.
"""

from fastapi import APIRouter, Response

from app.schemas.tlpt_auditor import TlptAuditReport, TlptAuditRequest
from app.services.tlpt_auditor_engine import tlpt_auditor_engine

router = APIRouter(prefix="/tlpt", tags=["DORA Art. 26–27 TLPT & TIBER-DE"])


@router.post("/audit", response_model=TlptAuditReport, summary="Audit DORA Art. 26 TLPT & TIBER-DE Readiness")
async def audit_tlpt(payload: TlptAuditRequest | None = None) -> TlptAuditReport:
    return tlpt_auditor_engine.audit_tlpt_readiness(payload)


@router.get("/latest", response_model=TlptAuditReport, summary="Get Latest TLPT Audit Scorecard")
async def get_latest_tlpt() -> TlptAuditReport:
    return tlpt_auditor_engine.get_latest_report()


@router.get("/export-pdf", summary="Export DIN 5008 DORA Art. 26 TLPT Attestation PDF")
async def export_tlpt_pdf(
    signatory_name: str = "Markus Freiherr von Berg, Head of Cyber Resilience & TLPT Control Team",
) -> Response:
    report = tlpt_auditor_engine.get_latest_report()
    pdf_path = tlpt_auditor_engine.generate_tlpt_pdf(report, signatory_name=signatory_name)
    with open(pdf_path, "rb") as f:
        pdf_bytes = f.read()
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename={pdf_path.name}"},
    )

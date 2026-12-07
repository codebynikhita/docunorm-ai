"""
DocuNorm AI — Day 51: Sovereign AI FinOps & SLA Credit Reconciliation REST Endpoints.
"""

from fastapi import APIRouter, Response

from app.schemas.finops_sla import FinOpsSlaReport, SlaCreditCalculationRequest
from app.services.finops_sla_engine import finops_sla_engine

router = APIRouter(prefix="/finops-sla", tags=["Sovereign FinOps & SLA Reconciliation"])


@router.post("/reconcile", response_model=FinOpsSlaReport, summary="Calculate AI FinOps Savings & Enforceable SLA Credits")
async def reconcile_finops_sla(payload: SlaCreditCalculationRequest | None = None) -> FinOpsSlaReport:
    return finops_sla_engine.reconcile(payload)


@router.get("/latest", response_model=FinOpsSlaReport, summary="Get Latest FinOps & SLA Settlement Statement")
async def get_latest_finops_sla() -> FinOpsSlaReport:
    return finops_sla_engine.get_latest_report()


@router.get("/export-pdf", summary="Export DIN 5008 FinOps & SLA Credit Settlement PDF")
async def export_finops_sla_pdf(
    signatory_name: str = "Dr. Tobias Lindner, Head of IT Procurement & FinOps Controlling",
) -> Response:
    report = finops_sla_engine.get_latest_report()
    pdf_path = finops_sla_engine.generate_finops_settlement_pdf(report, signatory_name=signatory_name)
    with open(pdf_path, "rb") as f:
        pdf_bytes = f.read()
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename={pdf_path.name}"},
    )

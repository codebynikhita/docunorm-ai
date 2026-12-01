"""
DocuNorm AI — Day 45: EU AI Act (VO (EU) 2024/1689) & BaFin MaRisk AT 7.2 REST Endpoints.
Provides endpoints for Annex III High-Risk conformity scoring, Art. 5 screening,
Art. 27 FRIA evaluation, and certified DIN 5008 Art. 47 Declaration of Conformity PDF export.
"""

from fastapi import APIRouter, Response

from app.schemas.eu_ai_act import EuAiActAuditRequest, EuAiActConformityReport
from app.services.eu_ai_act_engine import eu_ai_act_engine

router = APIRouter(prefix="/eu-ai-act", tags=["EU AI Act Conformity & Governance"])


@router.post(
    "/analyze",
    response_model=EuAiActConformityReport,
    summary="Execute EU AI Act Annex III & MaRisk AT 7.2 Conformity Audit",
)
async def analyze_eu_ai_act_conformity(
    payload: EuAiActAuditRequest | None = None,
) -> EuAiActConformityReport:
    """
    Evaluates AI vendor clauses or enterprise AI deployments against EU AI Act
    Articles 5, 9–15, 25, 27 (FRIA), and 50, plus German BaFin MaRisk AT 7.2.
    """
    return eu_ai_act_engine.evaluate_conformity(payload)


@router.get(
    "/latest",
    response_model=EuAiActConformityReport,
    summary="Get Latest EU AI Act Conformity Scorecard & FRIA",
)
async def get_latest_eu_ai_act_report() -> EuAiActConformityReport:
    """
    Retrieves the latest EU AI Act conformity evaluation report and FRIA assessment.
    """
    return eu_ai_act_engine.get_latest_report()


@router.get(
    "/export-pdf",
    summary="Export Certified DIN 5008 EU Declaration of Conformity (Art. 47) PDF",
)
async def export_eu_ai_act_pdf(
    signatory_name: str = "Dr. Katharina von Humboldt, Chief AI & BaFin Compliance Officer",
) -> Response:
    """
    Generates and streams an official 2-page DIN 5008 EU Declaration of Conformity
    (Art. 47 / Annex V VO (EU) 2024/1689) PDF with cryptographic SHA-256 seal.
    """
    report = eu_ai_act_engine.get_latest_report()
    pdf_path = eu_ai_act_engine.generate_conformity_declaration_pdf(
        report, signatory_name=signatory_name
    )

    with open(pdf_path, "rb") as f:
        pdf_bytes = f.read()

    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f"attachment; filename={pdf_path.name}",
        },
    )

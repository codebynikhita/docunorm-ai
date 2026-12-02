"""
DocuNorm AI — Day 46: NIS-2 (§ 32 BSIG-E) & DORA Art. 19 Incident Triage REST Endpoints.
Provides endpoints for quantitative Delegated Reg (EU) 2024/1772 classification,
24h/72h/1-month BaFin & BSI notification timelines, vendor SLA conflict checks,
structured BaFin/BSI XML export, and certified DIN 5008 PDF dossier generation.
"""

from fastapi import APIRouter, Response

from app.schemas.incident_triage import IncidentTriageReport, IncidentTriageRequest
from app.services.incident_triage_engine import incident_triage_engine

router = APIRouter(prefix="/incident-triage", tags=["NIS-2 & DORA Art. 19 Incident Meldewesen"])


@router.post(
    "/classify",
    response_model=IncidentTriageReport,
    summary="Classify ICT Incident under DORA Art. 19 & NIS-2 § 32 BSIG-E",
)
async def classify_ict_incident(
    payload: IncidentTriageRequest | None = None,
) -> IncidentTriageReport:
    """
    Evaluates an ICT incident against all 7 materiality criteria under
    Delegated Regulation (EU) 2024/1772, generates 24h/72h/30d statutory deadlines,
    and checks vendor notification SLA compliance.
    """
    return incident_triage_engine.classify_incident(payload)


@router.get(
    "/latest",
    response_model=IncidentTriageReport,
    summary="Get Latest Incident Materiality Classification & Reporting Timeline",
)
async def get_latest_incident_triage() -> IncidentTriageReport:
    """
    Retrieves the latest NIS-2 / DORA Art. 19 incident triage assessment.
    """
    return incident_triage_engine.get_latest_report()


@router.get(
    "/export-xml",
    summary="Export Structured BaFin MVP / BSI Meldeportal XML Notification",
)
async def export_incident_xml() -> Response:
    """
    Generates and streams a structured XML regulatory notification aligned with
    BaFin DORA Art. 19 & BSI NIS-2 electronic reporting schemas.
    """
    report = incident_triage_engine.get_latest_report()
    xml_content = incident_triage_engine.export_bafin_bsi_xml(report)

    return Response(
        content=xml_content.encode("utf-8"),
        media_type="application/xml",
        headers={
            "Content-Disposition": f"attachment; filename=BAFIN_BSI_INCIDENT_{str(report.triage_id)[:8]}.xml",
        },
    )


@router.get(
    "/export-pdf",
    summary="Export Certified DIN 5008 BaFin / BSI Incident Dossier PDF",
)
async def export_incident_pdf(
    signatory_name: str = "Stefan von Stein, CISO & DORA-Meldebeauftragter",
) -> Response:
    """
    Generates and streams an official 2-page DIN 5008 Major Incident Materiality
    and Notification Schedule PDF with cryptographic SHA-256 seal.
    """
    report = incident_triage_engine.get_latest_report()
    pdf_path = incident_triage_engine.generate_incident_dossier_pdf(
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

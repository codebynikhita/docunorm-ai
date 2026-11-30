"""
DocuNorm AI — Day 44: Contract Hierarchy & Statutory Precedence Graph REST Endpoints.
Provides endpoints for DAG construction, BGB § 305b collision resolution,
and certified DIN 5008 PDF report generation.
"""

from fastapi import APIRouter, Response

from app.schemas.hierarchy_graph import ContractFamilyTree, HierarchyAnalysisRequest
from app.services.hierarchy_graph_engine import hierarchy_graph_engine

router = APIRouter(prefix="/hierarchy-graph", tags=["Contract Hierarchy & Precedence Graph"])


@router.post(
    "/analyze",
    response_model=ContractFamilyTree,
    summary="Construct Contract DAG & Resolve Precedence Clashes",
)
async def analyze_contract_hierarchy(
    payload: HierarchyAnalysisRequest | None = None,
) -> ContractFamilyTree:
    """
    Constructs a Directed Acyclic Graph (DAG) across Master Services Agreements,
    Order Forms, SLAs, DPA/AVV, and General Terms (AGB), resolving cross-document
    normative collisions under BGB § 305b and DORA Art. 30.
    """
    return hierarchy_graph_engine.analyze_hierarchy(payload)


@router.get(
    "/latest",
    response_model=ContractFamilyTree,
    summary="Get Latest Contract Hierarchy DAG & Precedence Matrix",
)
async def get_latest_contract_hierarchy() -> ContractFamilyTree:
    """
    Retrieves the latest analyzed contract family tree DAG and clash resolution matrix.
    """
    return hierarchy_graph_engine.get_latest_tree()


@router.get(
    "/export-pdf",
    summary="Export Certified DIN 5008 Contract Hierarchy Dossier PDF",
)
async def export_hierarchy_graph_pdf(
    signatory_name: str = "Dr. Maximilian von Arnim, Fachanwalt für IT-Recht & Aufsichtsrecht",
) -> Response:
    """
    Generates and downloads an official 2-page DIN 5008 Contract Hierarchy
    and BGB § 305b Precedence Dossier PDF with cryptographic SHA-256 seal.
    """
    tree = hierarchy_graph_engine.get_latest_tree()
    pdf_path = hierarchy_graph_engine.generate_hierarchy_pdf(tree, signatory_name=signatory_name)

    with open(pdf_path, "rb") as f:
        pdf_bytes = f.read()

    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f"attachment; filename={pdf_path.name}",
        },
    )

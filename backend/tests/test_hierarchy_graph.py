"""
DocuNorm AI — Day 44: Multi-Document Contract Hierarchy & Statutory Precedence Graph Test Suite.
Validates multi-document DAG construction, BGB § 305b (Vorrang der Individualabrede) clash resolution,
DORA Art. 30 / KWG § 25b audit rights supremacy, certified DIN 5008 PDF generation,
and FastAPI REST endpoints.
"""

from pathlib import Path

from fastapi.testclient import TestClient

from app.main import app
from app.schemas.hierarchy_graph import (
    ClashSeverity,
    ContractDocumentType,
    HierarchyAnalysisRequest,
    RelationshipType,
)
from app.services.hierarchy_graph_engine import (
    CANONICAL_HIERARCHY_EDGES,
    CANONICAL_HIERARCHY_NODES,
    CANONICAL_PREDECENCE_CLASHES,
    hierarchy_graph_engine,
)


def test_canonical_hierarchy_structure():
    """
    Verifies that the canonical German enterprise contract hierarchy contains all 5 statutory ranks:
    Rank 1: Order Form (Individualabrede)
    Rank 2: DPA / AVV & DORA Security Schedule (Statutory Law)
    Rank 3: SLA (Technical Lex Specialis)
    Rank 4: Framework Agreement (MSA)
    Rank 5: Subordinate General Terms (AGB)
    """
    assert len(CANONICAL_HIERARCHY_NODES) >= 5
    ranks = {n.precedence_rank for n in CANONICAL_HIERARCHY_NODES}
    assert {1, 2, 3, 4, 5}.issubset(ranks)

    # Verify Order Form is Rank 1
    order_forms = [n for n in CANONICAL_HIERARCHY_NODES if n.doc_type == ContractDocumentType.ORDER_FORM]
    assert len(order_forms) >= 1
    assert order_forms[0].precedence_rank == 1

    # Verify AGB is Rank 5
    agb_nodes = [n for n in CANONICAL_HIERARCHY_NODES if n.doc_type == ContractDocumentType.GENERAL_TERMS]
    assert len(agb_nodes) >= 1
    assert agb_nodes[0].precedence_rank == 5


def test_hierarchy_edges_dag_relations():
    """
    Verifies that DAG edges properly map SUPERSEDES, OVERRIDES, and GOVERNS relationships.
    """
    assert len(CANONICAL_HIERARCHY_EDGES) >= 5
    relations = {e.relationship for e in CANONICAL_HIERARCHY_EDGES}
    assert RelationshipType.SUPERSEDES in relations
    assert RelationshipType.OVERRIDES in relations
    assert RelationshipType.GOVERNS in relations


def test_bgb_305b_clash_resolution():
    """
    Verifies that all 4 canonical clashes are resolved under BGB § 305b, DORA Art. 30, and GDPR Art. 28:
    1. Kündigungsfrist: 30 days Order Form beats 36 months AGB.
    2. Audit Access: DORA Art. 30(3)(e) beats AGB audit exclusion.
    3. Haftung: SLA EUR 5M beats MSA EUR 50k cap under BGB § 307.
    4. Data Residency: AVV EU-only beats AGB worldwide routing under GDPR Art. 28.
    """
    clashes = CANONICAL_PREDECENCE_CLASHES
    assert len(clashes) >= 4

    # Clash 1: Termination Notice
    c1 = next(c for c in clashes if c.clash_id == "CLASH-01-TERMINATION")
    assert "BGB § 305b" in c1.statutory_precedence_rule
    assert "30 Tage" in c1.binding_effective_text
    assert c1.severity == ClashSeverity.HARMONIZED

    # Clash 2: Audit Access
    c2 = next(c for c in clashes if c.clash_id == "CLASH-02-AUDIT-ACCESS")
    assert "DORA Art. 30" in c2.statutory_precedence_rule
    assert "BGB § 134" in c2.statutory_precedence_rule
    assert c2.severity == ClashSeverity.HARMONIZED

    # Clash 3: Liability Cap
    c3 = next(c for c in clashes if c.clash_id == "CLASH-03-LIABILITY-CAP")
    assert "5.000.000" in c3.binding_effective_text
    assert c3.severity == ClashSeverity.HARMONIZED

    # Clash 4: Data Residency
    c4 = next(c for c in clashes if c.clash_id == "CLASH-04-DATA-RESIDENCY")
    assert "DSGVO Art. 28" in c4.statutory_precedence_rule
    assert c4.severity == ClashSeverity.HARMONIZED


def test_analyze_contract_hierarchy():
    """
    Verifies end-to-end execution of the hierarchy analysis engine.
    """
    req = HierarchyAnalysisRequest(include_standard_templates=True)
    tree = hierarchy_graph_engine.analyze_hierarchy(req)

    assert tree.total_documents >= 5
    assert len(tree.hierarchy_nodes) == tree.total_documents
    assert len(tree.hierarchy_edges) >= 5
    assert len(tree.detected_clashes) >= 4
    assert tree.precedence_integrity_score >= 90.0
    assert tree.bgb_305b_compliance_certified is True
    assert len(tree.sha256_tree_seal) == 64


def test_generate_hierarchy_pdf():
    """
    Verifies generation of the certified 2-page DIN 5008 Contract Hierarchy Dossier PDF.
    """
    tree = hierarchy_graph_engine.get_latest_tree()
    pdf_path = hierarchy_graph_engine.generate_hierarchy_pdf(tree)

    assert isinstance(pdf_path, Path)
    assert pdf_path.exists()
    pdf_bytes = pdf_path.read_bytes()
    assert len(pdf_bytes) > 2000
    assert pdf_bytes.startswith(b"%PDF-")


def test_rest_endpoints_hierarchy_graph():
    """
    Verifies FastAPI REST endpoints: POST /analyze, GET /latest, and GET /export-pdf.
    """
    client = TestClient(app)

    # 1. Analyze hierarchy
    analyze_resp = client.post("/api/v1/hierarchy-graph/analyze", json={"include_standard_templates": True})
    assert analyze_resp.status_code == 200
    data = analyze_resp.json()
    assert data["total_documents"] >= 5
    assert data["precedence_integrity_score"] >= 90.0
    assert data["bgb_305b_compliance_certified"] is True
    assert len(data["hierarchy_nodes"]) >= 5
    assert len(data["detected_clashes"]) >= 4

    # 2. Get latest tree
    latest_resp = client.get("/api/v1/hierarchy-graph/latest")
    assert latest_resp.status_code == 200
    latest_data = latest_resp.json()
    assert latest_data["sha256_tree_seal"] == data["sha256_tree_seal"]

    # 3. Export PDF
    pdf_resp = client.get("/api/v1/hierarchy-graph/export-pdf")
    assert pdf_resp.status_code == 200
    assert pdf_resp.headers["content-type"] == "application/pdf"
    assert "attachment; filename=" in pdf_resp.headers["content-disposition"]
    assert pdf_resp.content.startswith(b"%PDF-")

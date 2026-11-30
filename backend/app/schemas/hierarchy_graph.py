"""
DocuNorm AI — Day 44: Multi-Document Contract Hierarchy & Statutory Precedence Graph Schemas.
Models inter-document relationships across Master Services Agreements (MSA), Order Forms (Einzelauftrag),
Service Level Agreements (SLA), Data Processing Agreements (AVV), and General Terms (AGB),
resolving normative collisions under BGB § 305b (Vorrang der Individualabrede) and DORA Art. 30.
"""

from datetime import datetime
from enum import StrEnum
from uuid import UUID, uuid4

from pydantic import BaseModel, Field


class ContractDocumentType(StrEnum):
    ORDER_FORM = "ORDER_FORM"  # Einzelauftrag / Leistungsbestellung (Rank 1: Individualabrede)
    DATA_PROCESSING_AGREEMENT = "DATA_PROCESSING_AGREEMENT"  # AVV nach DSGVO Art. 28 (Rank 2: Statutory Data Protection)
    SECURITY_SCHEDULE = "SECURITY_SCHEDULE"  # Sicherheitsanlage / TOMs gem. DORA Art. 9 (Rank 2: Statutory ICT Security)
    SERVICE_LEVEL_AGREEMENT = "SERVICE_LEVEL_AGREEMENT"  # SLA / Leistungsqualitätsvereinbarung (Rank 3: Technical Lex Specialis)
    FRAMEWORK_AGREEMENT = "FRAMEWORK_AGREEMENT"  # IT-Rahmenvertrag / Master Services Agreement (Rank 4: Framework Boilerplate)
    GENERAL_TERMS = "GENERAL_TERMS"  # Allgemeine Geschäftsbedingungen / AGB (Rank 5: Subordinate General Terms)


class RelationshipType(StrEnum):
    GOVERNS = "GOVERNS"
    SUPPLEMENTS = "SUPPLEMENTS"
    OVERRIDES = "OVERRIDES"
    SUPERSEDES = "SUPERSEDES"


class ClashSeverity(StrEnum):
    CRITICAL_CLASH = "CRITICAL_CLASH"  # Blatant contradiction (e.g. 30 days vs 36 months)
    AMBIGUOUS_CONFLICT = "AMBIGUOUS_CONFLICT"  # Divergent terminology needing interpretation
    HARMONIZED = "HARMONIZED"  # Successfully resolved under BGB § 305b


class DocumentNode(BaseModel):
    doc_id: str
    title: str
    doc_type: ContractDocumentType
    precedence_rank: int = Field(..., ge=1, le=5, description="1 = highest priority (Individualabrede), 5 = lowest (AGB)")
    effective_date: str
    governing_law: str = "Deutsches Recht (BGB / HGB)"
    parent_doc_id: str | None = None
    child_doc_ids: list[str] = Field(default_factory=list)
    key_clauses_count: int = 0


class HierarchyEdge(BaseModel):
    source_doc_id: str
    target_doc_id: str
    relationship: RelationshipType
    binding_priority: str


class PrecedenceClash(BaseModel):
    clash_id: str
    topic: str  # e.g. "Kündigungsfrist & Laufzeit", "Haftungshöchstgrenze", "Aufsichtliche Prüfrechte"
    higher_doc_id: str
    higher_doc_title: str
    higher_doc_type: ContractDocumentType
    higher_clause_excerpt: str
    lower_doc_id: str
    lower_doc_title: str
    lower_doc_type: ContractDocumentType
    lower_clause_excerpt: str
    statutory_precedence_rule: str  # e.g. "BGB § 305b (Vorrang der Individualabrede)"
    resolution_verdict: str
    binding_effective_text: str
    severity: ClashSeverity


class ContractFamilyTree(BaseModel):
    tree_id: UUID = Field(default_factory=uuid4)
    tenant_id: str = "siemens-ag"
    generated_at: datetime
    total_documents: int
    hierarchy_nodes: list[DocumentNode]
    hierarchy_edges: list[HierarchyEdge]
    detected_clashes: list[PrecedenceClash]
    precedence_integrity_score: float = Field(..., ge=0.0, le=100.0)
    bgb_305b_compliance_certified: bool = True
    sha256_tree_seal: str


class HierarchyAnalysisRequest(BaseModel):
    document_ids: list[str] = Field(default_factory=list)
    include_standard_templates: bool = True

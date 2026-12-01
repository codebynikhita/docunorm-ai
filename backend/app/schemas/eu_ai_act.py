"""
DocuNorm AI — Day 45: EU AI Act (Regulation (EU) 2024/1689) & BaFin MaRisk AT 7.2 Conformity Schemas.
Models High-Risk Annex III classification, Art. 5 prohibited practice screening,
Art. 9-15 technical & governance requirements, Art. 27 Fundamental Rights Impact Assessment (FRIA),
and Art. 47 EU Declaration of Conformity attestation.
"""

from datetime import datetime
from enum import StrEnum
from uuid import UUID, uuid4

from pydantic import BaseModel, Field


class AiRiskTier(StrEnum):
    UNACCEPTABLE_RISK = "UNACCEPTABLE_RISK"  # Art. 5: Prohibited AI practices
    HIGH_RISK = "HIGH_RISK"  # Art. 6 & Annex III: Banking Credit, Biometrics, Critical Infrastructure
    LIMITED_RISK = "LIMITED_RISK"  # Art. 50: Transparency obligations
    MINIMAL_RISK = "MINIMAL_RISK"  # General AI systems


class ArticleComplianceStatus(StrEnum):
    COMPLIANT = "COMPLIANT"
    PARTIAL_GAP = "PARTIAL_GAP"
    NON_COMPLIANT = "NON_COMPLIANT"


class AiActRequirementCheck(BaseModel):
    check_id: str
    article_ref: str
    title_de: str
    statutory_mandate_de: str
    status: ArticleComplianceStatus
    score: float = Field(..., ge=0.0, le=100.0)
    contractual_evidence: str
    remediation_action_de: str | None = None


class FriaDimensionResult(BaseModel):
    dimension_id: str
    fundamental_right: str
    affected_groups: str
    residual_risk_level: str
    mitigation_covenant: str


class EuAiActAuditRequest(BaseModel):
    system_name: str = "DocuNorm Enterprise Compliance LLM & Kredit-Vertragsprüfer"
    annex_iii_domain: str = "Anhang III Nr. 5 lit. b (Kreditwürdigkeitsprüfung & Finanzaufsicht)"
    deployer_sector: str = "CRR-Kreditinstitut / Finanzunternehmen (BaFin-beaufsichtigt)"
    document_id: str | None = None
    custom_clause_text: str | None = None


class EuAiActConformityReport(BaseModel):
    audit_id: UUID = Field(default_factory=uuid4)
    audited_at: datetime
    tenant_id: str = "siemens-ag"
    system_name: str
    annex_iii_domain: str
    deployer_sector: str
    risk_tier: AiRiskTier
    overall_conformity_score: float = Field(..., ge=0.0, le=100.0)
    ce_conformity_ready: bool
    prohibited_practices_detected: list[str] = Field(default_factory=list)
    article_checks: list[AiActRequirementCheck]
    fria_assessment: list[FriaDimensionResult]
    contract_gap_warnings: list[str] = Field(default_factory=list)
    recommended_ai_addendum_clause: str
    sha256_conformity_seal: str

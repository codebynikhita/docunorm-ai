"""
DocuNorm AI — Day 47: DORA Art. 26–27 TLPT (Threat-Led Penetration Testing) & TIBER-DE Schemas.
Models Red-Team testing cadence, pooled TLPT vendor covenants, TIBER-EU/DE phase readiness,
and contractual non-obstruction audits.
"""

from datetime import datetime
from enum import StrEnum
from uuid import UUID, uuid4

from pydantic import BaseModel, Field


class TlptReadinessStatus(StrEnum):
    TLPT_CERTIFIED = "TLPT_CERTIFIED"
    CONDITIONAL_GAPS = "CONDITIONAL_GAPS"
    BLOCKED_NON_COMPLIANT = "BLOCKED_NON_COMPLIANT"


class TiberPhase(StrEnum):
    PREPARATION = "PREPARATION"  # Threat Intelligence & Scope Definition
    TESTING = "TESTING"  # Live Red-Team Adversary Simulation
    CLOSURE = "CLOSURE"  # Purple-Team Remediation & Test Report


class TlptCheckItem(BaseModel):
    check_id: str
    article_ref: str
    title_de: str
    status: str  # "COMPLIANT" | "GAP_DETECTED"
    score: float = Field(..., ge=0.0, le=100.0)
    finding_de: str
    remediation_de: str | None = None


class TiberPhaseSchedule(BaseModel):
    phase: TiberPhase
    phase_label_de: str
    authority_oversight: str
    duration_weeks: int
    mandatory_deliverable: str


class TlptAuditRequest(BaseModel):
    provider_name: str = "Sovereign Core-Banking Cloud GmbH"
    critical_function_name: str = "SEPA Instant Clearing & Kernbank-Plattform"
    custom_contract_clause: str | None = None
    last_tlpt_months_ago: int = Field(default=14, ge=0, le=120)
    pooled_tlpt_supported: bool = True


class TlptAuditReport(BaseModel):
    audit_id: UUID = Field(default_factory=uuid4)
    audited_at: datetime
    tenant_id: str = "siemens-ag"
    provider_name: str
    critical_function_name: str
    readiness_status: TlptReadinessStatus
    overall_tlpt_score: float = Field(..., ge=0.0, le=100.0)
    months_until_next_mandatory_tlpt: int
    checks: list[TlptCheckItem]
    tiber_phases: list[TiberPhaseSchedule]
    recommended_tlpt_clause: str
    sha256_tlpt_seal: str

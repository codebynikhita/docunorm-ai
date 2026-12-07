"""
DocuNorm AI — Day 50: BSI C5:2020 Type II & Gaia-X Sovereign Cloud Infrastructure Schemas.
Audits hosting regions (Hetzner Falkenstein / Frankfurt eu-central-1), ISAE 3000 C5 attestations,
6 core BSI C5 domains (OIS, SP, KRY, OPS, BCM, COM), and exports DIN 5008 C5 Readiness Certificates.
"""

from datetime import datetime
from enum import StrEnum
from uuid import UUID, uuid4

from pydantic import BaseModel, Field


class SovereigntyTier(StrEnum):
    GAIA_X_SOVEREIGN = "GAIA_X_SOVEREIGN"  # 100% EEA control plane & German datacenter
    HYBRID_COMPLIANT = "HYBRID_COMPLIANT"  # C5 Type II attested with EU-HSM boundary controls
    NON_SOVEREIGN_RISK = "NON_SOVEREIGN_RISK"  # Missing C5 Type II or non-EEA data egress


class BsiC5DomainScore(BaseModel):
    domain_code: str  # OIS, SP, KRY, OPS, BCM, COM
    domain_name_de: str
    controls_passed: int
    controls_total: int
    compliance_pct: float = Field(..., ge=0.0, le=100.0)
    status: str  # "ATTESTED" | "DEFICIENT"
    evidence_note: str


class BsiC5AuditRequest(BaseModel):
    provider_name: str = "Hetzner Online GmbH Sovereign Kubernetes (Falkenstein / Frankfurt)"
    datacenter_location: str = "Falkenstein (fsn1-dc14) & Nürnberg (nbg1) — Deutschland"
    has_valid_c5_type_ii: bool = True
    eu_only_control_plane: bool = True
    rto_minutes: int = Field(default=15, ge=1)
    rpo_minutes: int = Field(default=5, ge=0)


class BsiC5AuditReport(BaseModel):
    audit_id: UUID = Field(default_factory=uuid4)
    audited_at: datetime
    tenant_id: str = "siemens-ag"
    provider_name: str
    datacenter_location: str
    sovereignty_tier: SovereigntyTier
    overall_c5_score: float = Field(..., ge=0.0, le=100.0)
    isae_3000_valid: bool
    gaia_x_compliant: bool
    domains: list[BsiC5DomainScore]
    resilience_verdict_de: str
    sha256_c5_seal: str

"""
DocuNorm AI — Day 48: Sovereign Encryption Governance, HSM BYOK/HYOK & Schrems TIA Schemas.
Models BSI TR-02102-1 cipher compliance, post-quantum cryptography (ML-KEM-1024 / PQC) readiness,
EU sovereign key custody, and GDPR Art. 44–49 / EDPB 04/2026 Transfer Impact Assessments (TIA).
"""

from datetime import datetime
from enum import StrEnum
from uuid import UUID, uuid4

from pydantic import BaseModel, Field


class KeyCustodyModel(StrEnum):
    SOVEREIGN_EU_HYOK = "SOVEREIGN_EU_HYOK"  # Hold-Your-Own-Key in German Bank HSM
    EU_HSM_BYOK = "EU_HSM_BYOK"  # Bring-Your-Own-Key in EU-resident FIPS 140-3 Level 3 HSM
    VENDOR_MANAGED_KEYS = "VENDOR_MANAGED_KEYS"  # Cloud provider holds root decryption capability


class TransferComplianceGrade(StrEnum):
    SOVEREIGN_EXEMPT = "SOVEREIGN_EXEMPT"  # Zero foreign jurisdiction exposure
    TIA_PROTECTED = "TIA_PROTECTED"  # Protected via technical supplementary measures (EDPB 04/2026)
    SCHREMS_BLOCKED = "SCHREMS_BLOCKED"  # Unlawful non-EEA transfer risk (CLOUD Act / Art. 48 GDPR)


class CipherSuiteAudit(BaseModel):
    algorithm_name: str
    usage_scope: str
    bsi_tr_02102_compliant: bool
    pqc_ready: bool
    assessment_note: str


class CryptoGovernanceRequest(BaseModel):
    cloud_region: str = "Frankfurt am Main (eu-central-1 / Hetzner Falkenstein)"
    key_custody: KeyCustodyModel = KeyCustodyModel.SOVEREIGN_EU_HYOK
    parent_company_jurisdiction: str = "Deutschland / EWR (Keine US CLOUD Act Jurisdiktion)"
    encryption_at_rest: str = "AES-256-GCM + ML-KEM-1024 Hybrid Envelope"
    encryption_in_transit: str = "TLS 1.3 (Forward Secrecy ECDHE-X25519)"
    motion_to_quash_covenant: bool = True


class CryptoGovernanceReport(BaseModel):
    audit_id: UUID = Field(default_factory=uuid4)
    audited_at: datetime
    tenant_id: str = "siemens-ag"
    cloud_region: str
    key_custody: KeyCustodyModel
    parent_company_jurisdiction: str
    transfer_grade: TransferComplianceGrade
    sovereignty_score: float = Field(..., ge=0.0, le=100.0)
    cloud_act_subpoena_immune: bool
    cipher_audits: list[CipherSuiteAudit]
    tia_verdict_de: str
    recommended_hsm_covenant: str
    sha256_crypto_seal: str

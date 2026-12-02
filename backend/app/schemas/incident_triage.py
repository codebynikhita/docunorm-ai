"""
DocuNorm AI — Day 46: NIS-2 (§ 32 BSIG-E) & DORA Art. 19 Major ICT Incident Triage Schemas.
Models quantitative materiality classification under Delegated Regulation (EU) 2024/1772,
24h/72h/1-month BaFin & BSI statutory reporting timelines, and vendor SLA deadline validation.
"""

from datetime import datetime
from enum import StrEnum
from uuid import UUID, uuid4

from pydantic import BaseModel, Field


class IncidentSeverity(StrEnum):
    MAJOR_CRITICAL = "MAJOR_CRITICAL"  # Mandatory BaFin DORA Art. 19 & BSI § 32 BSIG notification
    SIGNIFICANT_NIS2 = "SIGNIFICANT_NIS2"  # Mandatory BSI § 32 NIS-2 notification
    MINOR_INTERNAL = "MINOR_INTERNAL"  # Internal MaRisk logging only


class NotificationStage(StrEnum):
    EARLY_WARNING_24H = "EARLY_WARNING_24H"  # Erstmeldung (<= 24h BSI / 4h DORA classification)
    INTERMEDIATE_72H = "INTERMEDIATE_72H"  # Zwischenmeldung (<= 72h)
    FINAL_REPORT_30D = "FINAL_REPORT_30D"  # Abschlussbericht (<= 1 Monat)


class MaterialityCriterionResult(BaseModel):
    criterion_id: str
    criterion_name_de: str
    statutory_threshold_de: str
    observed_value_de: str
    threshold_triggered: bool
    weight_points: float = Field(..., ge=0.0, le=30.0)


class NotificationTimelineStep(BaseModel):
    stage: NotificationStage
    stage_label_de: str
    authority: str
    deadline_hours: int
    deadline_utc: datetime
    mandatory_payload_summary: str
    vendor_contract_sla_compliant: bool


class IncidentTriageRequest(BaseModel):
    incident_title: str = "Ransomware-Vorfall & API-Gateway Ausfall Core-Banking Hosting"
    service_name: str = "SEPA Instant Payment & Kernbank-Ledger (Kritische Funktion)"
    affected_clients_pct: float = Field(default=12.5, ge=0.0, le=100.0)
    affected_clients_count: int = Field(default=145000, ge=0)
    downtime_hours: float = Field(default=4.5, ge=0.0)
    economic_impact_eur: float = Field(default=280000.0, ge=0.0)
    critical_function_impacted: bool = True
    confidentiality_data_loss: bool = True
    cross_border_eu_states: int = Field(default=3, ge=1)
    vendor_notification_sla_hours: float = Field(default=2.0, ge=0.0)


class IncidentTriageReport(BaseModel):
    triage_id: UUID = Field(default_factory=uuid4)
    classified_at: datetime
    tenant_id: str = "siemens-ag"
    incident_title: str
    service_name: str
    severity: IncidentSeverity
    is_major_ict_incident: bool
    triggered_criteria_count: int
    materiality_score: float = Field(..., ge=0.0, le=100.0)
    criteria_breakdown: list[MaterialityCriterionResult]
    notification_timeline: list[NotificationTimelineStep]
    contractual_sla_gap_warning: str | None = None
    recommended_sla_remediation_clause: str
    sha256_incident_seal: str

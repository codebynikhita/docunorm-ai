"""
DocuNorm AI — Day 51: Sovereign AI FinOps Token Telemetry & SLA Credit Reconciliation Schemas.
Models monthly LLM token budgets, semantic cache cost avoidance, contractual SLA availability vs.
actual uptime reconciliation, enforceable service credit rebates (Gutschrift), and BGB § 339 penalties.
"""

from datetime import datetime
from uuid import UUID, uuid4

from pydantic import BaseModel, Field


class TenantTokenCostBreakdown(BaseModel):
    tenant_id: str
    total_queries: int
    raw_tokens_without_cache: int
    billed_tokens_with_cache: int
    cache_savings_pct: float = Field(..., ge=0.0, le=100.0)
    gross_cost_eur: float
    net_cost_eur: float
    cost_saved_eur: float


class SlaCreditCalculationRequest(BaseModel):
    vendor_name: str = "Enterprise Cloud ICT Provider AG"
    monthly_contract_fee_eur: float = Field(default=120000.0, gt=0.0)
    promised_availability_pct: float = Field(default=99.95, ge=90.0, le=100.0)
    observed_availability_pct: float = Field(default=99.10, ge=0.0, le=100.0)
    critical_outage_days_delay: int = Field(default=2, ge=0)
    cache_hit_ratio_pct: float = Field(default=92.5, ge=0.0, le=100.0)


class FinOpsSlaReport(BaseModel):
    reconciliation_id: UUID = Field(default_factory=uuid4)
    reconciled_at: datetime
    vendor_name: str
    monthly_contract_fee_eur: float
    promised_availability_pct: float
    observed_availability_pct: float
    availability_deficit_pct: float
    downtime_minutes_observed: float
    sla_credit_tier_pct: float
    enforceable_sla_credit_eur: float
    bgb_339_delay_penalty_eur: float
    total_recoverable_rebate_eur: float
    dora_termination_right_triggered: bool
    tenant_finops_summary: list[TenantTokenCostBreakdown]
    total_ai_cost_saved_eur: float
    settlement_verdict_de: str
    sha256_settlement_seal: str

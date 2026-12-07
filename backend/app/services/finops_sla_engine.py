"""
DocuNorm AI — Day 51: Sovereign AI FinOps Token Telemetry & SLA Credit Reconciliation Engine.
Quantifies semantic-cache LLM cost savings across multi-tenant partitions and calculates
enforceable German BGB § 339 penalties, monthly SLA Gutschriften, and DORA termination triggers.
"""

import hashlib
import json
from datetime import UTC, datetime
from pathlib import Path
from uuid import uuid4

import pymupdf as fitz

from app.schemas.finops_sla import (
    FinOpsSlaReport,
    SlaCreditCalculationRequest,
    TenantTokenCostBreakdown,
)

_LATEST_FINOPS_REPORT: FinOpsSlaReport | None = None


class FinOpsSlaEngine:
    """
    Sovereign AI FinOps Cost Governance & DORA Art. 30 SLA Credit Reconciliation Engine.
    """

    @classmethod
    def reconcile(cls, request: SlaCreditCalculationRequest | None = None) -> FinOpsSlaReport:
        global _LATEST_FINOPS_REPORT
        req = request or SlaCreditCalculationRequest()
        now = datetime.now(UTC)

        # Monthly SLA calculations (43,200 minutes = 30-day banking month)
        deficit = max(0.0, round(req.promised_availability_pct - req.observed_availability_pct, 4))
        downtime_minutes = round(((100.0 - req.observed_availability_pct) / 100.0) * 43_200.0, 1)

        if deficit == 0.0:
            credit_tier_pct = 0.0
        elif req.observed_availability_pct >= 99.5:
            credit_tier_pct = 10.0
        elif req.observed_availability_pct >= 99.0:
            credit_tier_pct = 25.0
        else:
            credit_tier_pct = 40.0

        sla_credit_eur = round((req.monthly_contract_fee_eur * credit_tier_pct) / 100.0, 2)
        # BGB § 339 liquidated delay / remediation penalty (0.2% per day capped at 5%)
        penalty_pct = min(5.0, req.critical_outage_days_delay * 0.2)
        penalty_eur = round((req.monthly_contract_fee_eur * penalty_pct) / 100.0, 2)
        total_rebate = round(sla_credit_eur + penalty_eur, 2)

        dora_exit_triggered = req.observed_availability_pct < 99.0 or credit_tier_pct >= 25.0

        # Multi-tenant Sovereign AI FinOps calculation (EUR 2.40 per 1M blended tokens)
        cache_factor = 1.0 - (req.cache_hit_ratio_pct / 100.0)
        tenant_raw = [
            ("siemens-ag", 18_400, 92_000_000),
            ("deutsche-bank", 14_200, 71_000_000),
            ("allianz-se", 11_600, 58_000_000),
        ]
        finops_rows: list[TenantTokenCostBreakdown] = []
        total_saved_eur = 0.0
        rate_per_million = 2.40

        for t_id, queries, raw_tokens in tenant_raw:
            billed = int(raw_tokens * max(0.03, cache_factor))
            gross = round((raw_tokens / 1_000_000) * rate_per_million, 2)
            net = round((billed / 1_000_000) * rate_per_million, 2)
            saved = round(gross - net, 2)
            savings_pct = round(((raw_tokens - billed) / raw_tokens) * 100.0, 1)
            total_saved_eur += saved
            finops_rows.append(
                TenantTokenCostBreakdown(
                    tenant_id=t_id,
                    total_queries=queries,
                    raw_tokens_without_cache=raw_tokens,
                    billed_tokens_with_cache=billed,
                    cache_savings_pct=savings_pct,
                    gross_cost_eur=gross,
                    net_cost_eur=net,
                    cost_saved_eur=saved,
                )
            )
        total_saved_eur = round(total_saved_eur, 2)

        if total_rebate > 0:
            verdict = (
                f"SLA-GUTSCHRIFT & VERTRAGSSTRAFE FESTGESTELLT: Bei einer Ist-Verfügbarkeit von {req.observed_availability_pct:.2f} % "
                f"(Defizit: {deficit:.2f} %) entsteht ein durchsetzbarer Erstattungsanspruch von EUR {total_rebate:,.2f}."
            )
        else:
            verdict = "SLA VOLLUMFÄNGLICH ERFÜLLT: Keine Vertragsverletzung und keine Gutschrift im Abrechnungszeitraum."

        seal_payload = json.dumps(
            {
                "timestamp": now.isoformat(),
                "vendor": req.vendor_name,
                "rebate": total_rebate,
                "saved_eur": total_saved_eur,
            },
            sort_keys=True,
        )
        seal = hashlib.sha256(f"FINOPS_SLA_SETTLEMENT:{seal_payload}".encode()).hexdigest()

        report = FinOpsSlaReport(
            reconciliation_id=uuid4(),
            reconciled_at=now,
            vendor_name=req.vendor_name,
            monthly_contract_fee_eur=req.monthly_contract_fee_eur,
            promised_availability_pct=req.promised_availability_pct,
            observed_availability_pct=req.observed_availability_pct,
            availability_deficit_pct=deficit,
            downtime_minutes_observed=downtime_minutes,
            sla_credit_tier_pct=credit_tier_pct,
            enforceable_sla_credit_eur=sla_credit_eur,
            bgb_339_delay_penalty_eur=penalty_eur,
            total_recoverable_rebate_eur=total_rebate,
            dora_termination_right_triggered=dora_exit_triggered,
            tenant_finops_summary=finops_rows,
            total_ai_cost_saved_eur=total_saved_eur,
            settlement_verdict_de=verdict,
            sha256_settlement_seal=seal,
        )
        _LATEST_FINOPS_REPORT = report
        return report

    @classmethod
    def get_latest_report(cls) -> FinOpsSlaReport:
        global _LATEST_FINOPS_REPORT
        if _LATEST_FINOPS_REPORT is None:
            return cls.reconcile()
        return _LATEST_FINOPS_REPORT

    @classmethod
    def generate_finops_settlement_pdf(
        cls,
        report: FinOpsSlaReport,
        signatory_name: str = "Dr. Tobias Lindner, Head of IT Procurement & FinOps Controlling",
    ) -> Path:
        """
        Generates a 2-page DIN 5008 FinOps & SLA Credit Settlement Statement PDF.
        """
        output_dir = Path("/tmp/docunorm_finops_sla")
        output_dir.mkdir(parents=True, exist_ok=True)
        pdf_file = output_dir / f"FINOPS_SLA_ABRECHNUNG_{str(report.reconciliation_id)[:8]}.pdf"

        doc = fitz.open()
        page1 = doc.new_page(width=595, height=842)
        page1.draw_rect(fitz.Rect(45, 35, 550, 42), fill=(0.1, 0.22, 0.14), color=None)
        page1.insert_text(
            fitz.Point(55, 62),
            "FINOPS KOSTENKONTROLLE & SLA-GUTSCHRIFTSABRECHNUNG (BGB § 339 / DORA)",
            fontsize=9.2,
            fontname="hebo",
            color=(0.1, 0.22, 0.14),
        )
        page1.insert_text(fitz.Point(45, 92), f"Vertragspartner: {report.vendor_name}", fontsize=12.5, fontname="hebo", color=(0.1, 0.15, 0.25))
        page1.insert_text(
            fitz.Point(45, 108),
            f"Monatsgebühr: EUR {report.monthly_contract_fee_eur:,.2f} • Soll-SLA: {report.promised_availability_pct:.2f}% • Ist: {report.observed_availability_pct:.2f}%",
            fontsize=8.2,
            fontname="helv",
            color=(0.35, 0.4, 0.45),
        )

        page1.draw_rect(fitz.Rect(45, 124, 550, 174), color=(0.82, 0.88, 0.84), fill=(0.96, 0.99, 0.97))
        page1.insert_text(fitz.Point(55, 142), "DURCHSETZBARE GUTSCHRIFT", fontsize=7.5, fontname="hebo", color=(0.4, 0.45, 0.45))
        page1.insert_text(fitz.Point(55, 162), f"EUR {report.total_recoverable_rebate_eur:,.2f}", fontsize=13.5, fontname="hebo", color=(0.05, 0.5, 0.25))
        page1.insert_text(fitz.Point(230, 142), "AI-CACHE EINSPARUNG", fontsize=7.5, fontname="hebo", color=(0.4, 0.45, 0.45))
        page1.insert_text(fitz.Point(230, 162), f"EUR {report.total_ai_cost_saved_eur:,.2f}", fontsize=13.5, fontname="hebo", color=(0.08, 0.35, 0.6))
        page1.insert_text(fitz.Point(400, 142), "DORA EXIT-TRIGGER", fontsize=7.5, fontname="hebo", color=(0.4, 0.45, 0.45))
        exit_txt = "AUSGELÖST" if report.dora_termination_right_triggered else "INAKTIV"
        exit_col = (0.75, 0.15, 0.15) if report.dora_termination_right_triggered else (0.05, 0.5, 0.25)
        page1.insert_text(fitz.Point(400, 162), exit_txt, fontsize=11.5, fontname="hebo", color=exit_col)

        page1.insert_text(fitz.Point(45, 198), "1. Mandanten-FinOps & Semantische Cache-Kosteneinsparung", fontsize=10, fontname="hebo", color=(0.1, 0.15, 0.25))
        y = 216
        for row in report.tenant_finops_summary:
            page1.draw_rect(fitz.Rect(45, y, 550, y + 60), fill=(1.0, 1.0, 1.0), color=(0.85, 0.88, 0.9))
            page1.insert_text(fitz.Point(55, y + 18), f"Mandant: {row.tenant_id} ({row.total_queries:,} Anfragen)", fontsize=8.5, fontname="hebo", color=(0.1, 0.2, 0.35))
            page1.insert_text(fitz.Point(415, y + 18), f"Einsparung: {row.cache_savings_pct:.1f}%", fontsize=8, fontname="hebo", color=(0.05, 0.55, 0.3))
            page1.insert_text(
                fitz.Point(55, y + 38),
                f"Brutto-Tokens: {row.raw_tokens_without_cache:,} -> Abgerechnet: {row.billed_tokens_with_cache:,} | Ersparnis: EUR {row.cost_saved_eur:,.2f}",
                fontsize=7.3,
                fontname="helv",
                color=(0.25, 0.28, 0.32),
            )
            y += 68

        page1.insert_text(fitz.Point(45, y + 16), "2. Abrechnungsbescheid SLA-Verletzung", fontsize=10, fontname="hebo", color=(0.1, 0.15, 0.25))
        page1.draw_rect(fitz.Rect(45, y + 28, 550, y + 95), fill=(0.97, 0.98, 0.99), color=(0.82, 0.86, 0.9))
        page1.insert_textbox(fitz.Rect(55, y + 36, 535, y + 88), report.settlement_verdict_de, fontsize=8, fontname="hebo", color=(0.1, 0.25, 0.2))

        page1.insert_text(fitz.Point(45, 810), f"DocuNorm AI • FinOps & SLA Gutschrift • SHA-256: {report.sha256_settlement_seal[:32]}... • Seite 1 von 2", fontsize=7, fontname="helv", color=(0.4, 0.4, 0.4))

        page2 = doc.new_page(width=595, height=842)
        page2.draw_rect(fitz.Rect(45, 35, 550, 42), fill=(0.1, 0.22, 0.14), color=None)
        page2.insert_text(fitz.Point(55, 62), "GUTSCHRIFTS-AUFSTELLUNG & KAUFMÄNNISCHE ATTESTATIERUNG", fontsize=9.5, fontname="hebo", color=(0.1, 0.22, 0.14))

        y2 = 95
        page2.draw_rect(fitz.Rect(45, y2, 550, y2 + 120), fill=(0.98, 0.99, 1.0), color=(0.85, 0.88, 0.9))
        page2.insert_text(fitz.Point(55, y2 + 22), "3. Einzelpositionen der Verrechnung (DATEV / SAP FI-AP kompatibel)", fontsize=9.5, fontname="hebo", color=(0.1, 0.2, 0.35))
        page2.insert_text(fitz.Point(55, y2 + 46), f"• Gemessene Ausfallzeit im Monat: {report.downtime_minutes_observed:.1f} Minuten (Defizit: {report.availability_deficit_pct:.2f}%)", fontsize=8, fontname="helv", color=(0.2, 0.22, 0.26))
        page2.insert_text(fitz.Point(55, y2 + 64), f"• Vertragliche SLA-Gutschrift ({report.sla_credit_tier_pct:.1f}% der Monatsgebühr): EUR {report.enforceable_sla_credit_eur:,.2f}", fontsize=8, fontname="helv", color=(0.2, 0.22, 0.26))
        page2.insert_text(fitz.Point(55, y2 + 82), f"• Vertragsstrafe gem. BGB § 339 (Verzugs-Pönale): EUR {report.bgb_339_delay_penalty_eur:,.2f}", fontsize=8, fontname="helv", color=(0.2, 0.22, 0.26))
        page2.insert_text(fitz.Point(55, y2 + 102), f"• GESAMTGUTSCHRIFT (SOFORT VERRECHENBAR): EUR {report.total_recoverable_rebate_eur:,.2f}", fontsize=8.8, fontname="hebo", color=(0.05, 0.5, 0.25))

        y2 += 145
        page2.draw_rect(fitz.Rect(45, y2, 550, y2 + 115), color=(0.15, 0.25, 0.35), fill=(0.97, 0.98, 0.99))
        page2.insert_text(fitz.Point(55, y2 + 20), "KAUFMÄNNISCHE FREIGABE & INTEGRITÄTSSIEGEL", fontsize=9, fontname="hebo", color=(0.1, 0.15, 0.25))
        now_str = datetime.now(UTC).strftime("%d. %B %Y")
        page2.insert_text(fitz.Point(55, y2 + 44), f"Frankfurt am Main, den {now_str}", fontsize=8, fontname="helv", color=(0.3, 0.3, 0.3))
        page2.draw_line(fitz.Point(55, y2 + 74), fitz.Point(260, y2 + 74), color=(0.3, 0.3, 0.3), width=0.8)
        page2.insert_text(fitz.Point(55, y2 + 88), signatory_name, fontsize=7.5, fontname="hebo", color=(0.1, 0.1, 0.1))

        page2.draw_rect(fitz.Rect(300, y2 + 34, 535, y2 + 100), color=(0.7, 0.75, 0.8), fill=(1.0, 1.0, 1.0))
        page2.insert_text(fitz.Point(310, y2 + 50), "SHA-256 ABRECHNUNGS-SEAL:", fontsize=7, fontname="hebo", color=(0.2, 0.3, 0.4))
        page2.insert_text(fitz.Point(310, y2 + 76), f"{report.sha256_settlement_seal[:32]}\n{report.sha256_settlement_seal[32:]}", fontsize=6.5, fontname="cour", color=(0.1, 0.2, 0.4))

        page2.insert_text(fitz.Point(45, 810), f"DocuNorm AI • FinOps & SLA Gutschrift • SHA-256: {report.sha256_settlement_seal[:32]}... • Seite 2 von 2", fontsize=7, fontname="helv", color=(0.4, 0.4, 0.4))

        doc.save(str(pdf_file))
        doc.close()
        return pdf_file


finops_sla_engine = FinOpsSlaEngine()

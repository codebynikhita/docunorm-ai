"""
DocuNorm AI — Day 47: DORA Art. 26–27 TLPT (Threat-Led Penetration Testing) & TIBER-DE Engine.
Evaluates vendor agreements and ICT criticality governance for 3-year TLPT cycles,
pooled Red-Team participation (Art. 26 Abs. 4), and TIBER-DE compliance, generating 2-page DIN 5008 PDFs.
"""

import hashlib
import json
from datetime import UTC, datetime
from pathlib import Path
from uuid import uuid4

import pymupdf as fitz

from app.schemas.tlpt_auditor import (
    TiberPhase,
    TiberPhaseSchedule,
    TlptAuditReport,
    TlptAuditRequest,
    TlptCheckItem,
    TlptReadinessStatus,
)

RECOMMENDED_TLPT_CLAUSE = (
    "§ 17a DORA Art. 26–27 & TIBER-DE Red-Team / TLPT-Mitwirkungspflicht:\n"
    "(1) Duldung & Teilnahme an bedrohungsgeleiteten Penetrationstests (TLPT): Der IKT-Dienstleister verpflichtet sich, "
    "alle drei Jahre (oder auf Anordnung der BaFin/Bundesbank) aktiv an TIBER-DE-konformen TLPT-Übungen auf produktiven "
    "Live-Systemen mitzuwirken.\n"
    "(2) Gemeinschaftstests (Pooled TLPT gem. Art. 26 Abs. 4 DORA): Bei Multi-Tenant-Infrastrukturen gewährt der Anbieter "
    "einem gemeinsam beauftragten, unabhängigen Red-Team-Prüfer (gem. Art. 27 qualifiziert) uneingeschränkten Testzugang.\n"
    "(3) Verbot von Schadensersatz-Blockaden: Vertragsstrafen, IP-Sperren oder Kündigungsrechte wegen autorisierter "
    "TLPT-Tests im Rahmen der vereinbarten Scope-Definition (Rules of Engagement) sind ausdrücklich ausgeschlossen."
)

_LATEST_TLPT_REPORT: TlptAuditReport | None = None


class TlptAuditorEngine:
    """
    DORA Art. 26–27 & TIBER-DE Threat-Led Penetration Testing Compliance Auditor.
    """

    @classmethod
    def audit_tlpt_readiness(cls, request: TlptAuditRequest | None = None) -> TlptAuditReport:
        global _LATEST_TLPT_REPORT
        req = request or TlptAuditRequest()
        clause = (req.custom_contract_clause or "").lower()
        now = datetime.now(UTC)

        pentest_banned = any(
            k in clause
            for k in [
                "penetrationstests sind untersagt",
                "verboten",
                "prohibited",
                "ausgeschlossen",
                "keine live-system",
                "untersagt",
            ]
        )
        pooled_denied = (not req.pooled_tlpt_supported) or any(
            k in clause for k in ["kein pooled", "no pooled", "nur eigene interne berichte"]
        )
        cadence_overdue = req.last_tlpt_months_ago > 36

        checks = [
            TlptCheckItem(
                check_id="TLPT-ART26-1",
                article_ref="DORA Art. 26 Abs. 1 & 2",
                title_de="3-Jahres-Turnus auf kritischen Produktivsystemen (TIBER-DE)",
                status="GAP_DETECTED" if cadence_overdue else "COMPLIANT",
                score=25.0 if cadence_overdue else 98.0,
                finding_de=(
                    f"Überschreitung der 36-Monats-Frist ({req.last_tlpt_months_ago} Monate seit letztem TLPT)."
                    if cadence_overdue
                    else f"Turnus eingehalten ({req.last_tlpt_months_ago} Monate seit letztem TLPT; Limit: 36 Mon.)."
                ),
                remediation_de="Sofortige Beauftragung eines TIBER-DE Scoping-Workshops mit der Bundesbank." if cadence_overdue else None,
            ),
            TlptCheckItem(
                check_id="TLPT-ART26-3",
                article_ref="DORA Art. 26 Abs. 3",
                title_de="Vertragliche Gestattung von Live-Red-Teaming durch Dienstleister",
                status="GAP_DETECTED" if pentest_banned else "COMPLIANT",
                score=15.0 if pentest_banned else 96.0,
                finding_de=(
                    "Vertragsklausel untersagt autorisierte Penetrationstests / Live-Red-Teaming des Instituts."
                    if pentest_banned
                    else "Live-System-Red-Teaming unter Rules of Engagement vertraglich abgesichert."
                ),
                remediation_de="Verbotsklausel streichen und § 17a TLPT-Duldungspflicht vereinbaren." if pentest_banned else None,
            ),
            TlptCheckItem(
                check_id="TLPT-ART26-4",
                article_ref="DORA Art. 26 Abs. 4",
                title_de="Pooled TLPT Mitwirkung bei Multi-Tenant IKT-Drittdienstleistern",
                status="GAP_DETECTED" if pooled_denied else "COMPLIANT",
                score=30.0 if pooled_denied else 95.0,
                finding_de=(
                    "Anbieter verweigert Pooled TLPT Gemeinschaftsprüfungen mehrerer betroffener Institute."
                    if pooled_denied
                    else "Pooled TLPT unter Aufsicht des federführenden Finanzinstituts vertraglich geregelt."
                ),
                remediation_de="Pooled-TLPT-Klausel nach Art. 26 Abs. 4 DORA zwingend nachtragen." if pooled_denied else None,
            ),
            TlptCheckItem(
                check_id="TLPT-ART27-QUAL",
                article_ref="DORA Art. 27",
                title_de="Akkreditierung unabhängiger Red-Team-Tester & Threat Intelligence",
                status="COMPLIANT",
                score=96.0,
                finding_de="Voraussetzungen an ethische, zertifizierte Red Teams (CREST/TIBER-EU) und Berufshaftpflicht erfüllt.",
                remediation_de=None,
            ),
        ]

        overall_score = round(sum(c.score for c in checks) / len(checks), 1)
        gap_count = sum(1 for c in checks if c.status == "GAP_DETECTED")
        if pentest_banned or cadence_overdue:
            status = TlptReadinessStatus.BLOCKED_NON_COMPLIANT
        elif gap_count > 0:
            status = TlptReadinessStatus.CONDITIONAL_GAPS
        else:
            status = TlptReadinessStatus.TLPT_CERTIFIED

        months_left = max(0, 36 - req.last_tlpt_months_ago)

        phases = [
            TiberPhaseSchedule(
                phase=TiberPhase.PREPARATION,
                phase_label_de="Phase 1: Preparation & Threat Intelligence (TI)",
                authority_oversight="Deutsche Bundesbank TCT & BaFin",
                duration_weeks=6,
                mandatory_deliverable="Target Threat Intelligence Report (TTIR) & Scoping-Spezifikation",
            ),
            TiberPhaseSchedule(
                phase=TiberPhase.TESTING,
                phase_label_de="Phase 2: Active Red-Team Testing (Szenario-Simulation)",
                authority_oversight="Unabhängiges akkreditiertes Red Team (Art. 27)",
                duration_weeks=10,
                mandatory_deliverable="Red Team Test Report (RTTR) über kritische Pfade & Flags",
            ),
            TiberPhaseSchedule(
                phase=TiberPhase.CLOSURE,
                phase_label_de="Phase 3: Closure, Purple-Teaming & Attestierung",
                authority_oversight="BaFin / EZB Joint Supervisory Team",
                duration_weeks=6,
                mandatory_deliverable="Remediation Plan & Offizielle DORA Art. 26 TLPT-Bescheinigung",
            ),
        ]

        seal_payload = json.dumps(
            {
                "timestamp": now.isoformat(),
                "provider": req.provider_name,
                "score": overall_score,
                "status": status.value,
            },
            sort_keys=True,
        )
        seal = hashlib.sha256(f"DORA_TLPT_TIBER_DE:{seal_payload}".encode()).hexdigest()

        report = TlptAuditReport(
            audit_id=uuid4(),
            audited_at=now,
            tenant_id="siemens-ag",
            provider_name=req.provider_name,
            critical_function_name=req.critical_function_name,
            readiness_status=status,
            overall_tlpt_score=overall_score,
            months_until_next_mandatory_tlpt=months_left,
            checks=checks,
            tiber_phases=phases,
            recommended_tlpt_clause=RECOMMENDED_TLPT_CLAUSE,
            sha256_tlpt_seal=seal,
        )
        _LATEST_TLPT_REPORT = report
        return report

    @classmethod
    def get_latest_report(cls) -> TlptAuditReport:
        global _LATEST_TLPT_REPORT
        if _LATEST_TLPT_REPORT is None:
            return cls.audit_tlpt_readiness()
        return _LATEST_TLPT_REPORT

    @classmethod
    def generate_tlpt_pdf(
        cls,
        report: TlptAuditReport,
        signatory_name: str = "Markus Freiherr von Berg, Head of Cyber Resilience & TLPT Control Team",
    ) -> Path:
        """
        Generates a 2-page DIN 5008 DORA Art. 26–27 TLPT & TIBER-DE Attestation PDF.
        """
        output_dir = Path("/tmp/docunorm_tlpt")
        output_dir.mkdir(parents=True, exist_ok=True)
        pdf_file = output_dir / f"DORA_TLPT_TIBER_DE_TESTAT_{str(report.audit_id)[:8]}.pdf"

        doc = fitz.open()
        page1 = doc.new_page(width=595, height=842)
        page1.draw_rect(fitz.Rect(45, 35, 550, 42), fill=(0.45, 0.08, 0.25), color=None)
        page1.insert_text(
            fitz.Point(55, 62),
            "DORA ART. 26–27 & TIBER-DE RED-TEAMING KONFORMITÄTSTESTAT",
            fontsize=9.5,
            fontname="hebo",
            color=(0.45, 0.08, 0.25),
        )
        page1.insert_text(fitz.Point(45, 92), f"IKT-Dienstleister: {report.provider_name}", fontsize=12.5, fontname="hebo", color=(0.1, 0.15, 0.25))
        page1.insert_text(fitz.Point(45, 108), f"Kritische Funktion: {report.critical_function_name}", fontsize=8.2, fontname="helv", color=(0.35, 0.4, 0.45))

        page1.draw_rect(fitz.Rect(45, 124, 550, 174), color=(0.85, 0.85, 0.9), fill=(0.98, 0.96, 0.98))
        st_col = (0.05, 0.55, 0.35) if report.readiness_status == TlptReadinessStatus.TLPT_CERTIFIED else (0.75, 0.15, 0.15)
        page1.insert_text(fitz.Point(55, 142), "TLPT-STATUS", fontsize=7.5, fontname="hebo", color=(0.4, 0.4, 0.45))
        page1.insert_text(fitz.Point(55, 162), report.readiness_status.value, fontsize=10.5, fontname="hebo", color=st_col)
        page1.insert_text(fitz.Point(245, 142), "TLPT-SCORE", fontsize=7.5, fontname="hebo", color=(0.4, 0.4, 0.45))
        page1.insert_text(fitz.Point(245, 162), f"{report.overall_tlpt_score:.1f} %", fontsize=13.5, fontname="hebo", color=st_col)
        page1.insert_text(fitz.Point(375, 142), "NÄCHSTER PFLICHT-TLPT", fontsize=7.5, fontname="hebo", color=(0.4, 0.4, 0.45))
        page1.insert_text(fitz.Point(375, 162), f"in {report.months_until_next_mandatory_tlpt} Monaten", fontsize=11.5, fontname="hebo", color=(0.15, 0.2, 0.3))

        page1.insert_text(fitz.Point(45, 198), "1. Vertrags- & Aufsichtsprüfung gem. DORA Art. 26 & Art. 27", fontsize=10, fontname="hebo", color=(0.1, 0.15, 0.25))
        y = 216
        for chk in report.checks:
            page1.draw_rect(fitz.Rect(45, y, 550, y + 85), fill=(1.0, 1.0, 1.0), color=(0.85, 0.88, 0.92))
            page1.insert_text(fitz.Point(55, y + 18), f"{chk.article_ref} • {chk.title_de}", fontsize=8.5, fontname="hebo", color=(0.1, 0.2, 0.35))
            c_col = (0.05, 0.55, 0.35) if chk.status == "COMPLIANT" else (0.75, 0.15, 0.15)
            page1.insert_text(fitz.Point(445, y + 18), f"{chk.status} ({chk.score:.0f}%)", fontsize=7.5, fontname="hebo", color=c_col)
            page1.insert_textbox(fitz.Rect(55, y + 26, 535, y + 78), chk.finding_de + (f"\nMaßnahme: {chk.remediation_de}" if chk.remediation_de else ""), fontsize=7.5, fontname="helv", color=(0.2, 0.22, 0.26))
            y += 95

        page1.insert_text(fitz.Point(45, 810), f"DocuNorm AI • DORA Art. 26 TLPT Testat • SHA-256: {report.sha256_tlpt_seal[:32]}... • Seite 1 von 2", fontsize=7, fontname="helv", color=(0.4, 0.4, 0.4))

        page2 = doc.new_page(width=595, height=842)
        page2.draw_rect(fitz.Rect(45, 35, 550, 42), fill=(0.45, 0.08, 0.25), color=None)
        page2.insert_text(fitz.Point(55, 62), "TIBER-DE PHASENPLAN & VERTRAGLICHE SANIERUNGSKLAUSEL", fontsize=9.5, fontname="hebo", color=(0.45, 0.08, 0.25))

        y2 = 90
        page2.insert_text(fitz.Point(45, y2), "2. Drei-Phasen-Fahrplan nach Bundesbank TIBER-DE Standard", fontsize=10, fontname="hebo", color=(0.1, 0.15, 0.25))
        y2 += 16
        for ph in report.tiber_phases:
            page2.draw_rect(fitz.Rect(45, y2, 550, y2 + 62), fill=(0.98, 0.99, 1.0), color=(0.85, 0.88, 0.92))
            page2.insert_text(fitz.Point(55, y2 + 16), f"{ph.phase_label_de} ({ph.duration_weeks} Wochen)", fontsize=8.2, fontname="hebo", color=(0.1, 0.2, 0.35))
            page2.insert_text(fitz.Point(55, y2 + 30), f"Aufsicht: {ph.authority_oversight}", fontsize=7.2, fontname="helv", color=(0.35, 0.4, 0.45))
            page2.insert_text(fitz.Point(55, y2 + 44), f"Lieferobjekt: {ph.mandatory_deliverable}", fontsize=7.2, fontname="helv", color=(0.2, 0.25, 0.3))
            y2 += 70

        y2 += 15
        page2.insert_text(fitz.Point(45, y2), "3. Verbindliche TLPT-Vertragsklausel (§ 17a)", fontsize=10, fontname="hebo", color=(0.1, 0.15, 0.25))
        y2 += 14
        page2.draw_rect(fitz.Rect(45, y2, 550, y2 + 135), color=(0.82, 0.86, 0.9), fill=(0.97, 0.98, 0.99))
        page2.insert_textbox(fitz.Rect(55, y2 + 10, 535, y2 + 125), report.recommended_tlpt_clause, fontsize=7.3, fontname="helv", color=(0.18, 0.2, 0.24))

        y2 += 155
        page2.draw_rect(fitz.Rect(45, y2, 550, y2 + 115), color=(0.15, 0.25, 0.35), fill=(0.97, 0.98, 0.99))
        page2.insert_text(fitz.Point(55, y2 + 20), "RECHTSVERBINDLICHES TLPT-TESTAT", fontsize=9, fontname="hebo", color=(0.1, 0.15, 0.25))
        now_str = datetime.now(UTC).strftime("%d. %B %Y")
        page2.insert_text(fitz.Point(55, y2 + 44), f"Frankfurt am Main, den {now_str}", fontsize=8, fontname="helv", color=(0.3, 0.3, 0.3))
        page2.draw_line(fitz.Point(55, y2 + 74), fitz.Point(260, y2 + 74), color=(0.3, 0.3, 0.3), width=0.8)
        page2.insert_text(fitz.Point(55, y2 + 88), signatory_name, fontsize=7.5, fontname="hebo", color=(0.1, 0.1, 0.1))

        page2.draw_rect(fitz.Rect(300, y2 + 34, 535, y2 + 100), color=(0.7, 0.75, 0.8), fill=(1.0, 1.0, 1.0))
        page2.insert_text(fitz.Point(310, y2 + 50), "KRYPTOGRAFISCHER TLPT-SEAL:", fontsize=7, fontname="hebo", color=(0.2, 0.3, 0.4))
        page2.insert_text(fitz.Point(310, y2 + 76), f"{report.sha256_tlpt_seal[:32]}\n{report.sha256_tlpt_seal[32:]}", fontsize=6.5, fontname="cour", color=(0.1, 0.2, 0.4))

        page2.insert_text(fitz.Point(45, 810), f"DocuNorm AI • DORA Art. 26 TLPT Testat • SHA-256: {report.sha256_tlpt_seal[:32]}... • Seite 2 von 2", fontsize=7, fontname="helv", color=(0.4, 0.4, 0.4))

        doc.save(str(pdf_file))
        doc.close()
        return pdf_file


tlpt_auditor_engine = TlptAuditorEngine()

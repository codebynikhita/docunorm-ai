"""
DocuNorm AI — Day 46: NIS-2 (§ 32 BSIG-E) & DORA Art. 19 Major ICT Incident Triage Engine.
Computes quantitative materiality against Delegated Regulation (EU) 2024/1772 thresholds,
generates exact UTC reporting timelines (4h/24h Early Warning, 72h Intermediate, 30d Final),
detects vendor SLA notification breaches, exports structured BaFin/BSI XML payloads,
and creates certified 2-page DIN 5008 Incident Dossiers.
"""

import hashlib
import json
from datetime import UTC, datetime, timedelta
from pathlib import Path
from uuid import uuid4
from xml.sax.saxutils import escape as xml_escape

import pymupdf as fitz

from app.schemas.incident_triage import (
    IncidentSeverity,
    IncidentTriageReport,
    IncidentTriageRequest,
    MaterialityCriterionResult,
    NotificationStage,
    NotificationTimelineStep,
)

RECOMMENDED_INCIDENT_SLA_CLAUSE = (
    "§ 16a Gesetzliche IKT-Vorfallsmeldefrist & Unterstützungspflicht (DORA Art. 19 / § 32 BSIG-E):\n"
    "(1) Unverzügliche Erstmeldung (2-Stunden-SLA): Der IKT-Dienstleister unterrichtet das Finanzinstitut "
    "unverzüglich, spätestens jedoch innerhalb von zwei (2) Stunden nach Kenntniserlangung eines sicherheitsrelevanten "
    "oder betriebskritischen IKT-Vorfalls (Ransomware, Datenabfluss, Ausfall kritischer Funktionen), sodass die gesetzliche "
    "4h/24h-Meldefrist an BaFin, EZB und BSI uneingeschränkt eingehalten werden kann.\n"
    "(2) Bereitstellung forensischer Indikatoren (72h-Zwischenmeldung): Spätestens 48 Stunden nach Erstmeldung liefert "
    "der Anbieter technische Ursachenanalyse (Root Cause), Kompromittierungsindikatoren (IOCs) und Eindämmungsmaßnahmen.\n"
    "(3) Kostenfreie Mitwirkung (30-Tage-Abschlussbericht): Der Anbieter unterstützt das Institut unentgeltlich bei der "
    "Erstellung des Abschlussberichts gem. DORA Art. 19 Abs. 4 lit. c sowie bei aufsichtsbehördlichen Rückfragen."
)

_LATEST_INCIDENT_REPORT: IncidentTriageReport | None = None


class IncidentTriageEngine:
    """
    NIS-2 (§ 32 BSIG-E) & DORA Art. 19 / Delegated Regulation (EU) 2024/1772 Incident Classification Engine.
    """

    @classmethod
    def classify_incident(cls, request: IncidentTriageRequest | None = None) -> IncidentTriageReport:
        global _LATEST_INCIDENT_REPORT
        req = request or IncidentTriageRequest()
        now = datetime.now(UTC)

        # Evaluate 7 statutory materiality criteria per Delegated Reg (EU) 2024/1772
        crit_critical = MaterialityCriterionResult(
            criterion_id="DORA-CRIT-01",
            criterion_name_de="Betroffenheit kritischer oder wichtiger Funktionen",
            statutory_threshold_de="Eingangsschwelle: Kritische/wichtige IKT-Funktion gestört (Art. 18 Abs. 1)",
            observed_value_de="JA — Kritische Zahlungs-/Kernbankfunktion betroffen" if req.critical_function_impacted else "NEIN — Nur unterstützende Systeme",
            threshold_triggered=req.critical_function_impacted,
            weight_points=25.0 if req.critical_function_impacted else 0.0,
        )

        clients_triggered = req.affected_clients_pct >= 10.0 or req.affected_clients_count >= 100_000
        crit_clients = MaterialityCriterionResult(
            criterion_id="DORA-CRIT-02",
            criterion_name_de="Betroffene Kunden, Gegenparteien & Transaktionen",
            statutory_threshold_de=">= 10 % aller betroffenen Kunden oder >= 100.000 Endkunden",
            observed_value_de=f"{req.affected_clients_pct:.1f} % ({req.affected_clients_count:,} Kunden)",
            threshold_triggered=clients_triggered,
            weight_points=18.0 if clients_triggered else 0.0,
        )

        downtime_triggered = (req.critical_function_impacted and req.downtime_hours >= 2.0) or req.downtime_hours >= 24.0
        crit_downtime = MaterialityCriterionResult(
            criterion_id="DORA-CRIT-03",
            criterion_name_de="Dauer und Ausfallzeit (Service Downtime)",
            statutory_threshold_de=">= 2 Stunden bei kritischen Funktionen oder >= 24 Stunden allgemein",
            observed_value_de=f"{req.downtime_hours:.1f} Stunden Ausfallzeit",
            threshold_triggered=downtime_triggered,
            weight_points=15.0 if downtime_triggered else 0.0,
        )

        crit_data = MaterialityCriterionResult(
            criterion_id="DORA-CRIT-04",
            criterion_name_de="Datenverlust / Vertraulichkeits- & Integritätsbruch",
            statutory_threshold_de="Erfolgreicher, böswilliger und unbefugter Zugriff auf Netzwerk-/Datensysteme",
            observed_value_de="BESTÄTIGT — Datenverlust / Vertraulichkeitsverletzung" if req.confidentiality_data_loss else "KEIN Datenabfluss festgestellt",
            threshold_triggered=req.confidentiality_data_loss,
            weight_points=17.0 if req.confidentiality_data_loss else 0.0,
        )

        econ_triggered = req.economic_impact_eur >= 100_000.0
        crit_econ = MaterialityCriterionResult(
            criterion_id="DORA-CRIT-05",
            criterion_name_de="Wirtschaftliche Auswirkungen & Schadenshöhe",
            statutory_threshold_de="Direkte/indirekte Kosten >= EUR 100.000",
            observed_value_de=f"EUR {req.economic_impact_eur:,.0f}",
            threshold_triggered=econ_triggered,
            weight_points=10.0 if econ_triggered else 0.0,
        )

        geo_triggered = req.cross_border_eu_states >= 2
        crit_geo = MaterialityCriterionResult(
            criterion_id="DORA-CRIT-06",
            criterion_name_de="Räumliche Ausbreitung (EU-Mitgliedstaaten)",
            statutory_threshold_de="Auswirkungen in >= 2 EU/EWR-Mitgliedstaaten",
            observed_value_de=f"{req.cross_border_eu_states} EU-Mitgliedstaat(en) betroffen",
            threshold_triggered=geo_triggered,
            weight_points=8.0 if geo_triggered else 0.0,
        )

        rep_triggered = (req.downtime_hours >= 4.0 and req.affected_clients_count >= 50_000) or (
            req.confidentiality_data_loss and req.affected_clients_pct >= 5.0
        )
        crit_rep = MaterialityCriterionResult(
            criterion_id="DORA-CRIT-07",
            criterion_name_de="Reputationsauswirkungen & Aufsichtliche Eskalation",
            statutory_threshold_de="Medienrelevante Störung oder wiederkehrende kritische Ausfälle",
            observed_value_de="HOCH — Öffentliche / Aufsichtsrechtliche Eskalation" if rep_triggered else "MODERATION — Geringe Außenwirkung",
            threshold_triggered=rep_triggered,
            weight_points=7.0 if rep_triggered else 0.0,
        )

        criteria = [
            crit_critical,
            crit_clients,
            crit_downtime,
            crit_data,
            crit_econ,
            crit_geo,
            crit_rep,
        ]
        triggered_count = sum(1 for c in criteria if c.threshold_triggered)
        materiality_score = round(sum(c.weight_points for c in criteria), 1)

        # Classification rule per Delegated Reg (EU) 2024/1772 Art. 8
        secondary_triggered = sum(1 for c in criteria[1:] if c.threshold_triggered)
        if req.critical_function_impacted and (req.confidentiality_data_loss or secondary_triggered >= 2):
            severity = IncidentSeverity.MAJOR_CRITICAL
            is_major = True
        elif triggered_count >= 2 or req.confidentiality_data_loss or req.downtime_hours >= 12.0:
            severity = IncidentSeverity.SIGNIFICANT_NIS2
            is_major = False
        else:
            severity = IncidentSeverity.MINOR_INTERNAL
            is_major = False

        # Vendor SLA Compliance check against 4h DORA / 24h NIS-2 reporting gates
        sla_breach_early = req.vendor_notification_sla_hours > 4.0
        sla_breach_72h = req.vendor_notification_sla_hours > 48.0

        sla_warning: str | None = None
        if sla_breach_early:
            sla_warning = (
                f"KRITISCHER SLA-VERSTOSS: Vertragliche Vorfallsmeldefrist des Anbieters ({req.vendor_notification_sla_hours:.1f} Std.) "
                "überschreitet das gesetzliche DORA Art. 19(4) / § 32 BSIG-E Zeitfenster (Erstmeldung max. 4 Std. nach Einstufung bzw. 24 Std. NIS-2). "
                "Das Institut riskiert Bußgelder durch BaFin und BSI mangels rechtzeitiger Zulieferer-Information."
            )

        timeline = [
            NotificationTimelineStep(
                stage=NotificationStage.EARLY_WARNING_24H,
                stage_label_de="1. Erstmeldung & Frühwarnung (4h DORA / 24h BSI NIS-2)",
                authority="BaFin MVP-Portal / EZB & BSI Meldestelle",
                deadline_hours=24,
                deadline_utc=now + timedelta(hours=24),
                mandatory_payload_summary="Vorfallsklassifizierung, betroffene kritische Funktionen, vorläufige Schadensindikatoren & mutmaßlicher Angriffsvektor.",
                vendor_contract_sla_compliant=not sla_breach_early,
            ),
            NotificationTimelineStep(
                stage=NotificationStage.INTERMEDIATE_72H,
                stage_label_de="2. Zwischenmeldung & IOC-Bericht (<= 72 Stunden)",
                authority="BaFin / Bundesbank & BSI",
                deadline_hours=72,
                deadline_utc=now + timedelta(hours=72),
                mandatory_payload_summary="Technische Ursachenanalyse (Root Cause), Kompromittierungsindikatoren (IOCs), Schweregrad-Update & Wiederanlaufstatus.",
                vendor_contract_sla_compliant=not sla_breach_72h,
            ),
            NotificationTimelineStep(
                stage=NotificationStage.FINAL_REPORT_30D,
                stage_label_de="3. Abschließender Vorfallsbericht (<= 1 Monat / 720h)",
                authority="BaFin Aufsicht & BSI (§ 32 Abs. 1 Nr. 3 BSIG-E)",
                deadline_hours=720,
                deadline_utc=now + timedelta(days=30),
                mandatory_payload_summary="Endgültige Ursachenbewertung, bezifferte wirtschaftliche Verluste, ergriffene Abhilfemaßnahmen & Präventionsplan.",
                vendor_contract_sla_compliant=True,
            ),
        ]

        seal_payload = json.dumps(
            {
                "timestamp": now.isoformat(),
                "title": req.incident_title,
                "severity": severity.value,
                "score": materiality_score,
                "criteria": [c.model_dump(mode="json") for c in criteria],
            },
            sort_keys=True,
        )
        seal = hashlib.sha256(f"DORA_ART19_NIS2_TRIAGE:{seal_payload}".encode()).hexdigest()

        report = IncidentTriageReport(
            triage_id=uuid4(),
            classified_at=now,
            tenant_id="siemens-ag",
            incident_title=req.incident_title,
            service_name=req.service_name,
            severity=severity,
            is_major_ict_incident=is_major,
            triggered_criteria_count=triggered_count,
            materiality_score=materiality_score,
            criteria_breakdown=criteria,
            notification_timeline=timeline,
            contractual_sla_gap_warning=sla_warning,
            recommended_sla_remediation_clause=RECOMMENDED_INCIDENT_SLA_CLAUSE,
            sha256_incident_seal=seal,
        )

        _LATEST_INCIDENT_REPORT = report
        return report

    @classmethod
    def get_latest_report(cls) -> IncidentTriageReport:
        global _LATEST_INCIDENT_REPORT
        if _LATEST_INCIDENT_REPORT is None:
            return cls.classify_incident()
        return _LATEST_INCIDENT_REPORT

    @classmethod
    def export_bafin_bsi_xml(cls, report: IncidentTriageReport) -> str:
        """
        Generates a structured XML regulatory reporting payload aligned with BaFin DORA Art. 19 & BSI NIS-2 schemas.
        """
        criteria_xml = "\n".join(
            f"""    <Criterion id="{xml_escape(c.criterion_id)}" triggered="{str(c.threshold_triggered).lower()}">
      <Name>{xml_escape(c.criterion_name_de)}</Name>
      <ObservedValue>{xml_escape(c.observed_value_de)}</ObservedValue>
      <WeightPoints>{c.weight_points:.1f}</WeightPoints>
    </Criterion>"""
            for c in report.criteria_breakdown
        )

        timeline_xml = "\n".join(
            f"""    <NotificationStage stage="{xml_escape(step.stage.value)}">
      <Authority>{xml_escape(step.authority)}</Authority>
      <DeadlineUTC>{step.deadline_utc.isoformat()}</DeadlineUTC>
      <VendorSlaCompliant>{str(step.vendor_contract_sla_compliant).lower()}</VendorSlaCompliant>
    </NotificationStage>"""
            for step in report.notification_timeline
        )

        return f"""<?xml version="1.0" encoding="UTF-8"?>
<DORA_Art19_NIS2_IncidentNotification xmlns="urn:eu:europa:dora:incident:2024:v1">
  <Header>
    <TriageID>{xml_escape(str(report.triage_id))}</TriageID>
    <TenantID>{xml_escape(report.tenant_id)}</TenantID>
    <ClassifiedAtUTC>{report.classified_at.isoformat()}</ClassifiedAtUTC>
    <SHA256Seal>{xml_escape(report.sha256_incident_seal)}</SHA256Seal>
  </Header>
  <IncidentSummary>
    <Title>{xml_escape(report.incident_title)}</Title>
    <AffectedService>{xml_escape(report.service_name)}</AffectedService>
    <Severity>{xml_escape(report.severity.value)}</Severity>
    <IsMajorICTIncident>{str(report.is_major_ict_incident).lower()}</IsMajorICTIncident>
    <MaterialityScore>{report.materiality_score:.1f}</MaterialityScore>
    <TriggeredCriteriaCount>{report.triggered_criteria_count}</TriggeredCriteriaCount>
  </IncidentSummary>
  <MaterialityCriteria>
{criteria_xml}
  </MaterialityCriteria>
  <ReportingTimeline>
{timeline_xml}
  </ReportingTimeline>
</DORA_Art19_NIS2_IncidentNotification>
"""

    @classmethod
    def generate_incident_dossier_pdf(
        cls,
        report: IncidentTriageReport,
        signatory_name: str = "Stefan von Stein, CISO & DORA-Meldebeauftragter",
    ) -> Path:
        """
        Generates an official 2-page DIN 5008 BaFin / BSI Major Incident Materiality Assessment
        and Notification Schedule PDF with cryptographic SHA-256 seal.
        """
        output_dir = Path("/tmp/docunorm_incident_triage")
        output_dir.mkdir(parents=True, exist_ok=True)
        pdf_file = output_dir / f"BAFIN_BSI_VORFALLSMELDUNG_{str(report.triage_id)[:8]}.pdf"

        doc = fitz.open()

        # ================= PAGE 1 =================
        page1 = doc.new_page(width=595, height=842)
        page1.draw_rect(fitz.Rect(45, 35, 550, 42), fill=(0.55, 0.08, 0.12), color=None)
        page1.insert_text(
            fitz.Point(55, 62),
            "AMTLICHE VORFALLSKLASSIFIZIERUNG GEM. DORA ART. 19 & § 32 BSIG-E (NIS-2)",
            fontsize=9.2,
            fontname="hebo",
            color=(0.55, 0.08, 0.12),
        )

        page1.insert_text(
            fitz.Point(45, 92),
            f"Vorfall: {report.incident_title[:62]}",
            fontsize=12.5,
            fontname="hebo",
            color=(0.08, 0.15, 0.25),
        )
        page1.insert_text(
            fitz.Point(45, 108),
            f"Betroffener Dienst: {report.service_name[:75]}",
            fontsize=8.2,
            fontname="helv",
            color=(0.35, 0.4, 0.45),
        )

        # Scorecard Banner
        page1.draw_rect(fitz.Rect(45, 124, 550, 174), color=(0.85, 0.85, 0.88), fill=(0.98, 0.96, 0.96))
        sev_color = (0.7, 0.1, 0.1) if report.is_major_ict_incident else (0.1, 0.45, 0.25)
        page1.insert_text(fitz.Point(55, 142), "EINSTUFUNG", fontsize=7.5, fontname="hebo", color=(0.4, 0.4, 0.45))
        page1.insert_text(fitz.Point(55, 162), report.severity.value, fontsize=11, fontname="hebo", color=sev_color)

        page1.insert_text(fitz.Point(210, 142), "ERHEBLICHKEITS-SCORE", fontsize=7.5, fontname="hebo", color=(0.4, 0.4, 0.45))
        page1.insert_text(fitz.Point(210, 162), f"{report.materiality_score:.1f} / 100", fontsize=13.5, fontname="hebo", color=sev_color)

        page1.insert_text(fitz.Point(365, 142), "SCHWELLENWERTE", fontsize=7.5, fontname="hebo", color=(0.4, 0.4, 0.45))
        page1.insert_text(fitz.Point(365, 162), f"{report.triggered_criteria_count} von 7 ausgelöst", fontsize=11.5, fontname="hebo", color=(0.15, 0.2, 0.3))

        # Section 1: 7 Delegated Reg 2024/1772 Criteria
        page1.insert_text(
            fitz.Point(45, 198),
            "1. Prüfung der 7 Erheblichkeitskriterien gem. Delegierter VO (EU) 2024/1772",
            fontsize=9.8,
            fontname="hebo",
            color=(0.1, 0.15, 0.25),
        )

        y = 214
        page1.draw_rect(fitz.Rect(45, y, 550, y + 18), fill=(0.92, 0.93, 0.96), color=(0.8, 0.84, 0.9))
        page1.insert_text(fitz.Point(52, y + 12), "Kriterium", fontsize=7.5, fontname="hebo", color=(0.2, 0.25, 0.3))
        page1.insert_text(fitz.Point(240, y + 12), "Beobachtung & Schwellenwert", fontsize=7.5, fontname="hebo", color=(0.2, 0.25, 0.3))
        page1.insert_text(fitz.Point(475, y + 12), "Status", fontsize=7.5, fontname="hebo", color=(0.2, 0.25, 0.3))
        y += 18

        for crit in report.criteria_breakdown:
            row_h = 62
            bg = (1.0, 0.97, 0.97) if crit.threshold_triggered else (1.0, 1.0, 1.0)
            page1.draw_rect(fitz.Rect(45, y, 550, y + row_h), fill=bg, color=(0.88, 0.9, 0.92))
            page1.insert_text(fitz.Point(52, y + 15), crit.criterion_id, fontsize=7.2, fontname="hebo", color=(0.35, 0.38, 0.45))
            page1.insert_textbox(
                fitz.Rect(52, y + 20, 232, y + 56),
                crit.criterion_name_de,
                fontsize=7.5,
                fontname="hebo",
                color=(0.1, 0.15, 0.25),
            )
            page1.insert_text(fitz.Point(240, y + 16), crit.observed_value_de[:52], fontsize=7.6, fontname="hebo", color=(0.15, 0.2, 0.3))
            page1.insert_textbox(
                fitz.Rect(240, y + 22, 465, y + 56),
                f"Schwelle: {crit.statutory_threshold_de}",
                fontsize=6.8,
                fontname="helv",
                color=(0.35, 0.38, 0.42),
            )
            status_lbl = "AUSGELÖST" if crit.threshold_triggered else "UNTER SCHWELLE"
            st_col = (0.72, 0.12, 0.12) if crit.threshold_triggered else (0.2, 0.5, 0.3)
            page1.insert_text(fitz.Point(475, y + 18), status_lbl, fontsize=7.2, fontname="hebo", color=st_col)
            page1.insert_text(fitz.Point(475, y + 32), f"{crit.weight_points:.0f} Pkt", fontsize=7.2, fontname="helv", color=(0.4, 0.4, 0.45))
            y += row_h

        page1.insert_text(
            fitz.Point(45, 810),
            f"DocuNorm AI • DORA Art. 19 & NIS-2 Meldung • SHA-256: {report.sha256_incident_seal[:32]}... • Seite 1 von 2",
            fontsize=7,
            fontname="helv",
            color=(0.4, 0.4, 0.4),
        )

        # ================= PAGE 2 =================
        page2 = doc.new_page(width=595, height=842)
        page2.draw_rect(fitz.Rect(45, 35, 550, 42), fill=(0.55, 0.08, 0.12), color=None)
        page2.insert_text(
            fitz.Point(55, 62),
            "GESETZLICHER MELDEPLAN (24H / 72H / 1 MONAT) & SLA-KONFORMITÄT",
            fontsize=9.5,
            fontname="hebo",
            color=(0.55, 0.08, 0.12),
        )

        y2 = 90
        page2.insert_text(
            fitz.Point(45, y2),
            "2. Verbindliche Meldefristen an BaFin, EZB und BSI (§ 32 BSIG-E / DORA Art. 19)",
            fontsize=9.8,
            fontname="hebo",
            color=(0.1, 0.15, 0.25),
        )
        y2 += 16

        for step in report.notification_timeline:
            page2.draw_rect(fitz.Rect(45, y2, 550, y2 + 72), color=(0.85, 0.88, 0.92), fill=(0.98, 0.99, 1.0))
            page2.insert_text(fitz.Point(55, y2 + 16), step.stage_label_de, fontsize=8.2, fontname="hebo", color=(0.1, 0.2, 0.35))
            sla_ok_col = (0.05, 0.5, 0.3) if step.vendor_contract_sla_compliant else (0.75, 0.12, 0.12)
            sla_ok_txt = "ANBIETER-SLA KONFORM" if step.vendor_contract_sla_compliant else "ANBIETER-SLA FRISTVERSTOSS"
            page2.insert_text(fitz.Point(410, y2 + 16), sla_ok_txt, fontsize=7.2, fontname="hebo", color=sla_ok_col)
            page2.insert_text(
                fitz.Point(55, y2 + 30),
                f"Empfänger: {step.authority} • Fristende (UTC): {step.deadline_utc.strftime('%d.%m.%Y %H:%M')} UTC",
                fontsize=7.2,
                fontname="helv",
                color=(0.3, 0.35, 0.4),
            )
            page2.insert_textbox(
                fitz.Rect(55, y2 + 36, 535, y2 + 66),
                step.mandatory_payload_summary,
                fontsize=7.1,
                fontname="helv",
                color=(0.2, 0.22, 0.26),
            )
            y2 += 80

        if report.contractual_sla_gap_warning:
            page2.draw_rect(fitz.Rect(45, y2, 550, y2 + 54), color=(0.8, 0.2, 0.2), fill=(1.0, 0.94, 0.94))
            page2.insert_textbox(
                fitz.Rect(55, y2 + 8, 535, y2 + 48),
                report.contractual_sla_gap_warning,
                fontsize=7.4,
                fontname="hebo",
                color=(0.65, 0.1, 0.1),
            )
            y2 += 64

        page2.insert_text(
            fitz.Point(45, y2 + 10),
            "3. Vertragliche Sanierungsklausel für IKT-Dienstleister (§ 16a Vorfallsmeldung)",
            fontsize=9.8,
            fontname="hebo",
            color=(0.1, 0.15, 0.25),
        )
        y2 += 24
        page2.draw_rect(fitz.Rect(45, y2, 550, y2 + 135), color=(0.82, 0.86, 0.9), fill=(0.97, 0.98, 0.99))
        page2.insert_textbox(
            fitz.Rect(55, y2 + 8, 535, y2 + 128),
            report.recommended_sla_remediation_clause,
            fontsize=7.2,
            fontname="helv",
            color=(0.18, 0.2, 0.24),
        )

        # Signatory & Seal
        y2 += 155
        page2.draw_rect(fitz.Rect(45, y2, 550, y2 + 120), color=(0.15, 0.25, 0.35), fill=(0.97, 0.98, 0.99))
        page2.insert_text(fitz.Point(55, y2 + 20), "REVISIONSSICHERE MELDEATTESTATIERUNG & INTEGRITÄTSSIEGEL", fontsize=8.8, fontname="hebo", color=(0.1, 0.15, 0.25))
        now_str = datetime.now(UTC).strftime("%d. %B %Y")
        page2.insert_text(fitz.Point(55, y2 + 44), f"Frankfurt am Main, den {now_str}", fontsize=8, fontname="helv", color=(0.3, 0.3, 0.3))
        page2.draw_line(fitz.Point(55, y2 + 76), fitz.Point(260, y2 + 76), color=(0.3, 0.3, 0.3), width=0.8)
        page2.insert_text(fitz.Point(55, y2 + 89), signatory_name, fontsize=7.5, fontname="hebo", color=(0.1, 0.1, 0.1))
        page2.insert_text(fitz.Point(55, y2 + 101), "Verantwortliche Meldestelle DORA Art. 19 / § 32 BSIG-E", fontsize=7, fontname="helv", color=(0.4, 0.4, 0.4))

        page2.draw_rect(fitz.Rect(300, y2 + 34, 535, y2 + 106), color=(0.7, 0.75, 0.8), fill=(1.0, 1.0, 1.0))
        page2.insert_text(fitz.Point(310, y2 + 50), "KRYPTOGRAFISCHER VORFALLS-SEAL:", fontsize=7, fontname="hebo", color=(0.2, 0.3, 0.4))
        page2.insert_text(fitz.Point(310, y2 + 68), f"Algorithmus: SHA-256 (BaFin MVP)\nZeitstempel: {datetime.now(UTC).isoformat()}", fontsize=6.5, fontname="helv", color=(0.4, 0.4, 0.4))
        page2.insert_text(fitz.Point(310, y2 + 94), f"{report.sha256_incident_seal[:32]}\n{report.sha256_incident_seal[32:]}", fontsize=6.5, fontname="cour", color=(0.1, 0.2, 0.4))

        page2.insert_text(
            fitz.Point(45, 810),
            f"DocuNorm AI • DORA Art. 19 & NIS-2 Meldung • SHA-256: {report.sha256_incident_seal[:32]}... • Seite 2 von 2",
            fontsize=7,
            fontname="helv",
            color=(0.4, 0.4, 0.4),
        )

        doc.save(str(pdf_file))
        doc.close()
        return pdf_file


incident_triage_engine = IncidentTriageEngine()

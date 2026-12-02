"""
DocuNorm AI — Day 46: NIS-2 (§ 32 BSIG-E) & DORA Art. 19 Incident Triage Test Suite.
Validates quantitative materiality classification under Delegated Regulation (EU) 2024/1772,
minor vs. major ICT incident thresholds, vendor SLA breach detection, BaFin/BSI XML export,
2-page DIN 5008 PDF generation, and FastAPI REST endpoints.
"""

from pathlib import Path

import pymupdf as fitz
from fastapi.testclient import TestClient

from app.main import app
from app.schemas.incident_triage import (
    IncidentSeverity,
    IncidentTriageRequest,
    NotificationStage,
)
from app.services.incident_triage_engine import incident_triage_engine


def test_major_critical_incident_classification():
    """
    Verifies MAJOR_CRITICAL classification when a critical banking function fails with
    >10% client impact, >=2h downtime, confidentiality breach, and >=EUR 100k impact.
    """
    report = incident_triage_engine.classify_incident()

    assert report.severity == IncidentSeverity.MAJOR_CRITICAL
    assert report.is_major_ict_incident is True
    assert report.triggered_criteria_count == 7
    assert report.materiality_score == 100.0
    assert report.contractual_sla_gap_warning is None
    assert len(report.criteria_breakdown) == 7
    assert len(report.notification_timeline) == 3
    assert report.notification_timeline[0].stage == NotificationStage.EARLY_WARNING_24H
    assert report.notification_timeline[0].vendor_contract_sla_compliant is True
    assert len(report.sha256_incident_seal) == 64


def test_minor_internal_incident_classification():
    """
    Verifies MINOR_INTERNAL classification when impact remains below Delegated Reg (EU) 2024/1772 gates.
    """
    req = IncidentTriageRequest(
        incident_title="Kurze Latenzspitze Entwicklungs-Sandbox",
        service_name="Internes Testsystem (Nicht kritisch)",
        affected_clients_pct=0.2,
        affected_clients_count=120,
        downtime_hours=0.5,
        economic_impact_eur=2500.0,
        critical_function_impacted=False,
        confidentiality_data_loss=False,
        cross_border_eu_states=1,
        vendor_notification_sla_hours=2.0,
    )

    report = incident_triage_engine.classify_incident(req)

    assert report.severity == IncidentSeverity.MINOR_INTERNAL
    assert report.is_major_ict_incident is False
    assert report.triggered_criteria_count == 0
    assert report.materiality_score == 0.0


def test_vendor_sla_deadline_breach_detection():
    """
    Verifies that a vendor contractual notice SLA exceeding 4 hours (e.g. 48 hours)
    flags a critical DORA Art. 19 / NIS-2 reporting deadline conflict.
    """
    req = IncidentTriageRequest(
        incident_title="US-Hyperscaler KMS Ausfall",
        vendor_notification_sla_hours=48.0,
    )

    report = incident_triage_engine.classify_incident(req)

    assert report.contractual_sla_gap_warning is not None
    assert "KRITISCHER SLA-VERSTOSS" in report.contractual_sla_gap_warning
    assert report.notification_timeline[0].vendor_contract_sla_compliant is False
    assert "DORA Art. 19" in report.recommended_sla_remediation_clause


def test_xml_and_pdf_exports():
    """
    Verifies BaFin/BSI XML export structure and certified 2-page DIN 5008 PDF generation.
    """
    report = incident_triage_engine.classify_incident()

    xml_str = incident_triage_engine.export_bafin_bsi_xml(report)
    assert xml_str.startswith('<?xml version="1.0"')
    assert "<DORA_Art19_NIS2_IncidentNotification" in xml_str
    assert "<IsMajorICTIncident>true</IsMajorICTIncident>" in xml_str
    assert report.sha256_incident_seal in xml_str

    pdf_path = incident_triage_engine.generate_incident_dossier_pdf(report)
    assert isinstance(pdf_path, Path)
    assert pdf_path.exists()
    assert pdf_path.read_bytes().startswith(b"%PDF-")

    with fitz.open(str(pdf_path)) as doc:
        assert doc.page_count == 2


def test_rest_endpoints_incident_triage():
    """
    Verifies FastAPI REST endpoints: POST /classify, GET /latest, GET /export-xml, GET /export-pdf.
    """
    client = TestClient(app)

    resp = client.post(
        "/api/v1/incident-triage/classify",
        json={
            "incident_title": "Core SEPA Ledger Outage",
            "affected_clients_pct": 18.0,
            "downtime_hours": 5.0,
            "vendor_notification_sla_hours": 12.0,
        },
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["severity"] == "MAJOR_CRITICAL"
    assert data["contractual_sla_gap_warning"] is not None

    latest_resp = client.get("/api/v1/incident-triage/latest")
    assert latest_resp.status_code == 200
    assert latest_resp.json()["sha256_incident_seal"] == data["sha256_incident_seal"]

    xml_resp = client.get("/api/v1/incident-triage/export-xml")
    assert xml_resp.status_code == 200
    assert "application/xml" in xml_resp.headers["content-type"]
    assert "<DORA_Art19_NIS2_IncidentNotification" in xml_resp.text

    pdf_resp = client.get("/api/v1/incident-triage/export-pdf")
    assert pdf_resp.status_code == 200
    assert pdf_resp.headers["content-type"] == "application/pdf"
    assert pdf_resp.content.startswith(b"%PDF-")

"""
DocuNorm AI — Day 48: Sovereign Encryption Governance, HSM BYOK/HYOK & Schrems TIA Engine.
Evaluates cipher suites against BSI TR-02102-1, verifies Post-Quantum (PQC) hybrid readiness,
scores EU key custody against US CLOUD Act exposure, and exports 2-page DIN 5008 TIA PDFs.
"""

import hashlib
import json
from datetime import UTC, datetime
from pathlib import Path
from uuid import uuid4

import pymupdf as fitz

from app.schemas.crypto_governance import (
    CipherSuiteAudit,
    CryptoGovernanceReport,
    CryptoGovernanceRequest,
    KeyCustodyModel,
    TransferComplianceGrade,
)

RECOMMENDED_HSM_COVENANT = (
    "§ 18a Kryptografische Souveränität, EU-HSM BYOK/HYOK & Art. 48 DSGVO Abwehrpflicht:\n"
    "(1) Ausschließliche Schlüsselkontrolle (Zero-Knowledge HYOK): Sämtliche Vertragsdaten, Vektoreinbettungen und "
    "Backups werden vor Verlassen des Bank-Perimeters mittels AES-256-GCM und PQC-Schlüsselaustausch (ML-KEM-1024) "
    "verschlüsselt. Die Wurzel- und Datenverschlüsselungsschlüssel (KEK/DEK) verbleiben ausschließlich in zertifizierten "
    "EU-Hardware-Sicherheitsmodulen (FIPS 140-3 Level 3) unter alleinigem Kryptohoheitsrecht des Finanzinstituts.\n"
    "(2) Technischer Ausschluss der Entschlüsselung: Der Anbieter besitzt zu keinem Zeitpunkt die technische Möglichkeit, "
    "Klartextdaten auszulesen oder an Behörden von Drittstaaten herauszugeben.\n"
    "(3) Gerichtliche Anfechtungspflicht (Motion to Quash): Bei Anordnungen nach 18 U.S.C. § 2713 (CLOUD Act) ohne "
    "Rechtshilfeabkommen (MLAT) gem. Art. 48 DSGVO ficht der Anbieter die Anordnung gerichtlich an und informiert das Institut."
)

_LATEST_CRYPTO_REPORT: CryptoGovernanceReport | None = None


class CryptoGovernanceEngine:
    """
    BSI TR-02102-1 Cryptographic Governance & GDPR Art. 44–49 Transfer Impact Assessment Engine.
    """

    @classmethod
    def audit_crypto_governance(cls, request: CryptoGovernanceRequest | None = None) -> CryptoGovernanceReport:
        global _LATEST_CRYPTO_REPORT
        req = request or CryptoGovernanceRequest()
        now = datetime.now(UTC)

        rest_lower = req.encryption_at_rest.lower()
        transit_lower = req.encryption_in_transit.lower()
        jur_lower = req.parent_company_jurisdiction.lower()

        deprecated_ciphers = ["sha-1", "md5", "3des", "rc4", "rsa-1024", "ecb"]
        rest_ok = ("aes-256" in rest_lower or "chacha20" in rest_lower) and not any(d in rest_lower for d in deprecated_ciphers)
        transit_ok = ("tls 1.3" in transit_lower or "tls1.3" in transit_lower) and not any(d in transit_lower for d in deprecated_ciphers)
        pqc_ok = any(p in rest_lower or p in transit_lower for p in ["ml-kem", "kyber", "pqc", "post-quantum"])

        ciphers = [
            CipherSuiteAudit(
                algorithm_name=req.encryption_at_rest,
                usage_scope="Data-at-Rest (Datenbank, pgvector & WORM Archive)",
                bsi_tr_02102_compliant=rest_ok,
                pqc_ready=pqc_ok,
                assessment_note=(
                    "BSI TR-02102-1 konform (>= 256-Bit symmetrisch, authentifizierte Verschlüsselung)."
                    if rest_ok
                    else "VERSTOSS gegen BSI TR-02102-1: Veraltete oder zu schwache Blockchiffre erkannt."
                ),
            ),
            CipherSuiteAudit(
                algorithm_name=req.encryption_in_transit,
                usage_scope="Data-in-Transit (API, SSE Audit Streams & Replikation)",
                bsi_tr_02102_compliant=transit_ok,
                pqc_ready=pqc_ok,
                assessment_note=(
                    "BSI TR-02102-2 konform (TLS 1.3 mit Perfect Forward Secrecy)."
                    if transit_ok
                    else "VERSTOSS gegen BSI TR-02102-2: TLS < 1.3 oder fehlende Perfect Forward Secrecy."
                ),
            ),
            CipherSuiteAudit(
                algorithm_name="Post-Quantum Key Encapsulation (ML-KEM-1024 / NIST FIPS 203)",
                usage_scope="Harvest-Now-Decrypt-Later Abwehr (Langzeit-Vertragsarchive)",
                bsi_tr_02102_compliant=pqc_ok,
                pqc_ready=pqc_ok,
                assessment_note=(
                    "PQC-Hybrid-Schlüsselaustausch aktiviert (Schutz gegen zukünftige Quanten-Entschlüsselung)."
                    if pqc_ok
                    else "HINWEIS: Keine Post-Quantum-Kryptografie für 10-jährige Aufbewahrungsfristen aktiv."
                ),
            ),
        ]

        is_explicit_eu_only = any(neg in jur_lower for neg in ["keine us", "ohne cloud act", "no us", "reine ewr"])
        us_cloud_act_risk = (not is_explicit_eu_only) and any(
            k in jur_lower for k in ["usa", "us ", "us-", "delaware", "california", "cloud act", "hyperscaler"]
        )
        is_vendor_keys = req.key_custody == KeyCustodyModel.VENDOR_MANAGED_KEYS

        if us_cloud_act_risk and is_vendor_keys:
            grade = TransferComplianceGrade.SCHREMS_BLOCKED
            immune = False
            score = 22.0
            verdict = (
                "UNZULÄSSIG GEM. DSGVO ART. 48 & EDPB 04/2026: US-Mutterkonzern mit anbieterverwalteten Schlüsseln "
                "(Vendor-Managed Keys) unterliegt unmittelbarem US CLOUD Act Durchgriff (18 U.S.C. § 2713)."
            )
        elif req.key_custody in (KeyCustodyModel.SOVEREIGN_EU_HYOK, KeyCustodyModel.EU_HSM_BYOK) and rest_ok and transit_ok:
            if not us_cloud_act_risk:
                grade = TransferComplianceGrade.SOVEREIGN_EXEMPT
                score = 99.0 if pqc_ok else 92.0
                verdict = "SOUVERÄN & KONFORM: Reine EWR-Jurisdiktion mit EU-HSM Schlüsselverwahrung ohne Drittstaaten-Exposition."
            else:
                grade = TransferComplianceGrade.TIA_PROTECTED if req.motion_to_quash_covenant else TransferComplianceGrade.SCHREMS_BLOCKED
                score = 90.0 if req.motion_to_quash_covenant else 52.0
                verdict = (
                    "TIA-ABGESICHERT: Technische Zusatzmaßnahmen (EU-HSM BYOK/HYOK) entziehen dem US-Anbieter die "
                    "technische Entschlüsselungsfähigkeit gem. EDPB 04/2026."
                    if req.motion_to_quash_covenant
                    else "MANGEL: Fehlende Motion-to-Quash Anfechtungspflicht trotz US-Anbieter."
                )
            immune = req.key_custody != KeyCustodyModel.VENDOR_MANAGED_KEYS and (not us_cloud_act_risk or req.motion_to_quash_covenant)
        else:
            grade = TransferComplianceGrade.SCHREMS_BLOCKED
            immune = False
            score = 40.0
            verdict = "Kryptografische Schutzmaßnahmen verletzen BSI TR-02102-1 oder DORA Art. 9."

        seal_payload = json.dumps(
            {
                "timestamp": now.isoformat(),
                "region": req.cloud_region,
                "custody": req.key_custody.value,
                "grade": grade.value,
                "score": score,
            },
            sort_keys=True,
        )
        seal = hashlib.sha256(f"CRYPTO_TIA_SEAL:{seal_payload}".encode()).hexdigest()

        report = CryptoGovernanceReport(
            audit_id=uuid4(),
            audited_at=now,
            tenant_id="siemens-ag",
            cloud_region=req.cloud_region,
            key_custody=req.key_custody,
            parent_company_jurisdiction=req.parent_company_jurisdiction,
            transfer_grade=grade,
            sovereignty_score=score,
            cloud_act_subpoena_immune=immune,
            cipher_audits=ciphers,
            tia_verdict_de=verdict,
            recommended_hsm_covenant=RECOMMENDED_HSM_COVENANT,
            sha256_crypto_seal=seal,
        )
        _LATEST_CRYPTO_REPORT = report
        return report

    @classmethod
    def get_latest_report(cls) -> CryptoGovernanceReport:
        global _LATEST_CRYPTO_REPORT
        if _LATEST_CRYPTO_REPORT is None:
            return cls.audit_crypto_governance()
        return _LATEST_CRYPTO_REPORT

    @classmethod
    def generate_crypto_tia_pdf(
        cls,
        report: CryptoGovernanceReport,
        signatory_name: str = "Dr. Felix Graf von Hardenberg, Chief Cryptographic Officer",
    ) -> Path:
        """
        Generates a 2-page DIN 5008 BSI TR-02102-1 & Schrems Transfer Impact Assessment PDF.
        """
        output_dir = Path("/tmp/docunorm_crypto_tia")
        output_dir.mkdir(parents=True, exist_ok=True)
        pdf_file = output_dir / f"BSI_KRYPTO_TIA_GUTACHTEN_{str(report.audit_id)[:8]}.pdf"

        doc = fitz.open()
        page1 = doc.new_page(width=595, height=842)
        page1.draw_rect(fitz.Rect(45, 35, 550, 42), fill=(0.05, 0.25, 0.3), color=None)
        page1.insert_text(
            fitz.Point(55, 62),
            "BSI TR-02102-1 & DSGVO ART. 48 TRANSFER IMPACT ASSESSMENT (TIA)",
            fontsize=9.5,
            fontname="hebo",
            color=(0.05, 0.25, 0.3),
        )
        page1.insert_text(fitz.Point(45, 92), f"Cloud-Region: {report.cloud_region}", fontsize=11.5, fontname="hebo", color=(0.1, 0.15, 0.25))
        page1.insert_text(fitz.Point(45, 108), f"Schlüsselmodell: {report.key_custody.value} • Jurisdiktion: {report.parent_company_jurisdiction}", fontsize=8, fontname="helv", color=(0.35, 0.4, 0.45))

        page1.draw_rect(fitz.Rect(45, 124, 550, 174), color=(0.82, 0.88, 0.9), fill=(0.95, 0.98, 0.99))
        gr_col = (0.05, 0.55, 0.35) if report.transfer_grade != TransferComplianceGrade.SCHREMS_BLOCKED else (0.75, 0.15, 0.15)
        page1.insert_text(fitz.Point(55, 142), "TIA-EINSTUFUNG", fontsize=7.5, fontname="hebo", color=(0.4, 0.45, 0.5))
        page1.insert_text(fitz.Point(55, 162), report.transfer_grade.value, fontsize=10.5, fontname="hebo", color=gr_col)
        page1.insert_text(fitz.Point(225, 142), "SOUVERÄNITÄTS-SCORE", fontsize=7.5, fontname="hebo", color=(0.4, 0.45, 0.5))
        page1.insert_text(fitz.Point(225, 162), f"{report.sovereignty_score:.1f} %", fontsize=13.5, fontname="hebo", color=gr_col)
        page1.insert_text(fitz.Point(375, 142), "CLOUD ACT IMMUNITÄT", fontsize=7.5, fontname="hebo", color=(0.4, 0.45, 0.5))
        imm_txt = "GEWÄHRLEISTET" if report.cloud_act_subpoena_immune else "UNZUREICHEND"
        page1.insert_text(fitz.Point(375, 162), imm_txt, fontsize=10.5, fontname="hebo", color=gr_col)

        page1.insert_text(fitz.Point(45, 198), "1. Kryptografische Prüfung gem. BSI TR-02102-1 & DORA Art. 9", fontsize=10, fontname="hebo", color=(0.1, 0.15, 0.25))
        y = 216
        for c in report.cipher_audits:
            page1.draw_rect(fitz.Rect(45, y, 550, y + 72), fill=(1.0, 1.0, 1.0), color=(0.85, 0.88, 0.92))
            page1.insert_text(fitz.Point(55, y + 18), c.algorithm_name[:58], fontsize=8.5, fontname="hebo", color=(0.1, 0.2, 0.35))
            c_col = (0.05, 0.55, 0.35) if c.bsi_tr_02102_compliant else (0.75, 0.15, 0.15)
            page1.insert_text(fitz.Point(435, y + 18), "BSI-KONFORM" if c.bsi_tr_02102_compliant else "MANGELHAFT", fontsize=7.5, fontname="hebo", color=c_col)
            page1.insert_text(fitz.Point(55, y + 32), f"Bereich: {c.usage_scope} • PQC-Bereit: {'JA' if c.pqc_ready else 'NEIN'}", fontsize=7.2, fontname="helv", color=(0.35, 0.4, 0.45))
            page1.insert_textbox(fitz.Rect(55, y + 38, 535, y + 66), c.assessment_note, fontsize=7.3, fontname="helv", color=(0.2, 0.22, 0.26))
            y += 80

        page1.insert_text(fitz.Point(45, y + 12), "2. Gutachterliches TIA-Ergebnis (EDPB 04/2026)", fontsize=10, fontname="hebo", color=(0.1, 0.15, 0.25))
        page1.draw_rect(fitz.Rect(45, y + 24, 550, y + 90), fill=(0.97, 0.98, 0.99), color=(0.82, 0.86, 0.9))
        page1.insert_textbox(fitz.Rect(55, y + 32, 535, y + 82), report.tia_verdict_de, fontsize=8, fontname="hebo", color=gr_col)

        page1.insert_text(fitz.Point(45, 810), f"DocuNorm AI • BSI TR-02102-1 & TIA Gutachten • SHA-256: {report.sha256_crypto_seal[:32]}... • Seite 1 von 2", fontsize=7, fontname="helv", color=(0.4, 0.4, 0.4))

        page2 = doc.new_page(width=595, height=842)
        page2.draw_rect(fitz.Rect(45, 35, 550, 42), fill=(0.05, 0.25, 0.3), color=None)
        page2.insert_text(fitz.Point(55, 62), "VERTRAGLICHE HSM-KLAUSEL (§ 18a) & INTEGRITÄTSNACHWEIS", fontsize=9.5, fontname="hebo", color=(0.05, 0.25, 0.3))

        y2 = 90
        page2.insert_text(fitz.Point(45, y2), "3. Verbindliche EU-HSM BYOK/HYOK Zusatzvereinbarung (§ 18a)", fontsize=10, fontname="hebo", color=(0.1, 0.15, 0.25))
        y2 += 16
        page2.draw_rect(fitz.Rect(45, y2, 550, y2 + 165), color=(0.82, 0.86, 0.9), fill=(0.97, 0.98, 0.99))
        page2.insert_textbox(fitz.Rect(55, y2 + 10, 535, y2 + 155), report.recommended_hsm_covenant, fontsize=7.5, fontname="helv", color=(0.18, 0.2, 0.24))

        y2 += 190
        page2.draw_rect(fitz.Rect(45, y2, 550, y2 + 120), color=(0.15, 0.25, 0.35), fill=(0.97, 0.98, 0.99))
        page2.insert_text(fitz.Point(55, y2 + 20), "KRYPTOGRAFISCHE ATTESTATIERUNG", fontsize=9, fontname="hebo", color=(0.1, 0.15, 0.25))
        now_str = datetime.now(UTC).strftime("%d. %B %Y")
        page2.insert_text(fitz.Point(55, y2 + 45), f"Frankfurt am Main, den {now_str}", fontsize=8, fontname="helv", color=(0.3, 0.3, 0.3))
        page2.draw_line(fitz.Point(55, y2 + 76), fitz.Point(260, y2 + 76), color=(0.3, 0.3, 0.3), width=0.8)
        page2.insert_text(fitz.Point(55, y2 + 90), signatory_name, fontsize=7.5, fontname="hebo", color=(0.1, 0.1, 0.1))

        page2.draw_rect(fitz.Rect(300, y2 + 34, 535, y2 + 105), color=(0.7, 0.75, 0.8), fill=(1.0, 1.0, 1.0))
        page2.insert_text(fitz.Point(310, y2 + 52), "SHA-256 TIA-INTEGRITÄTSSIEGEL:", fontsize=7, fontname="hebo", color=(0.2, 0.3, 0.4))
        page2.insert_text(fitz.Point(310, y2 + 78), f"{report.sha256_crypto_seal[:32]}\n{report.sha256_crypto_seal[32:]}", fontsize=6.5, fontname="cour", color=(0.1, 0.2, 0.4))

        page2.insert_text(fitz.Point(45, 810), f"DocuNorm AI • BSI TR-02102-1 & TIA Gutachten • SHA-256: {report.sha256_crypto_seal[:32]}... • Seite 2 von 2", fontsize=7, fontname="helv", color=(0.4, 0.4, 0.4))

        doc.save(str(pdf_file))
        doc.close()
        return pdf_file


crypto_governance_engine = CryptoGovernanceEngine()

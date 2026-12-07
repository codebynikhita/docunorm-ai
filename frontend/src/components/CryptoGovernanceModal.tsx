"use client";

import React, { useEffect, useState } from "react";
import {
  CryptoGovernanceReport,
  KeyCustodyModel,
  auditCryptoGovernance,
  downloadCryptoTiaPdf,
  getLatestCryptoGovernance,
} from "@/lib/api";

interface CryptoGovernanceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CryptoGovernanceModal: React.FC<CryptoGovernanceModalProps> = ({ isOpen, onClose }) => {
  const [report, setReport] = useState<CryptoGovernanceReport | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const loadInitial = async () => {
    try {
      setIsLoading(true);
      const data = await getLatestCryptoGovernance();
      setReport(data);
    } catch {
      const fresh = await auditCryptoGovernance();
      setReport(fresh);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadInitial();
    }
  }, [isOpen]);

  const runPreset = async (
    custody: KeyCustodyModel,
    region: string,
    jur: string,
    rest: string,
    transit: string
  ) => {
    try {
      setIsLoading(true);
      const res = await auditCryptoGovernance({
        key_custody: custody,
        cloud_region: region,
        parent_company_jurisdiction: jur,
        encryption_at_rest: rest,
        encryption_in_transit: transit,
      });
      setReport(res);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative w-full max-w-5xl rounded-2xl border border-slate-700/80 bg-slate-900 shadow-2xl overflow-hidden my-8">
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/80 px-6 py-4">
          <div className="flex items-center space-x-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 font-bold text-xl">
              🔐
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">
                BSI TR-02102-1 Krypto-Governance & Schrems TIA Auditor
              </h2>
              <p className="text-xs text-slate-400">
                EU-HSM BYOK/HYOK Schlüsselkontrolle, Post-Quantum Readiness (ML-KEM-1024) & CLOUD Act Immunität
              </p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white">
            ✕
          </button>
        </div>

        <div className="border-b border-slate-800 bg-slate-900/60 px-6 py-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() =>
                runPreset(
                  "SOVEREIGN_EU_HYOK",
                  "Frankfurt / Hetzner Falkenstein",
                  "Deutschland / EWR (Keine US CLOUD Act Jurisdiktion)",
                  "AES-256-GCM + ML-KEM-1024 Hybrid Envelope",
                  "TLS 1.3 (Forward Secrecy)"
                )
              }
              className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-300 hover:bg-emerald-500/20"
            >
              🛡️ EU HYOK + PQC
            </button>
            <button
              onClick={() =>
                runPreset(
                  "EU_HSM_BYOK",
                  "Frankfurt (eu-central-1)",
                  "US Hyperscaler (CLOUD Act Exposure)",
                  "AES-256-GCM",
                  "TLS 1.3"
                )
              }
              className="rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 text-xs text-cyan-300 hover:bg-cyan-500/20"
            >
              🔑 US Cloud + EU-HSM BYOK
            </button>
            <button
              onClick={() =>
                runPreset(
                  "VENDOR_MANAGED_KEYS",
                  "us-east-1 Virginia",
                  "USA (18 U.S.C. § 2713 CLOUD Act)",
                  "3DES / RSA-1024",
                  "TLS 1.1"
                )
              }
              className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs text-rose-300 hover:bg-rose-500/20"
            >
              🚫 Vendor Keys (Schrems Blocked)
            </button>
          </div>
          <button
            onClick={async () => {
              setIsExporting(true);
              try {
                await downloadCryptoTiaPdf();
              } finally {
                setIsExporting(false);
              }
            }}
            disabled={isExporting || isLoading}
            className="rounded-lg bg-cyan-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-cyan-500"
          >
            {isExporting ? "PDF..." : "⬇️ BSI & TIA Gutachten PDF"}
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[68vh] overflow-y-auto">
          {report && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <div className="text-xs text-slate-400 uppercase">TIA-Einstufung</div>
                  <div className={`mt-2 text-base font-bold ${report.transfer_grade === "SCHREMS_BLOCKED" ? "text-rose-400" : "text-emerald-400"}`}>
                    {report.transfer_grade}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <div className="text-xs text-slate-400 uppercase">Souveränitäts-Score</div>
                  <div className="mt-2 text-2xl font-bold text-cyan-400">{report.sovereignty_score.toFixed(1)}%</div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <div className="text-xs text-slate-400 uppercase">CLOUD Act Immunität</div>
                  <div className={`mt-2 text-base font-bold ${report.cloud_act_subpoena_immune ? "text-emerald-400" : "text-rose-400"}`}>
                    {report.cloud_act_subpoena_immune ? "IMMUN (BYOK/HYOK)" : "UNGESCHÜTZT"}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-xs text-slate-200">
                <span className="font-bold text-cyan-300">Gutachterliches TIA-Urteil: </span>
                {report.tia_verdict_de}
              </div>

              <div className="space-y-3">
                {report.cipher_audits.map((c, i) => (
                  <div key={i} className="rounded-xl border border-slate-800 bg-slate-950/50 p-4 flex flex-col md:flex-row md:items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-semibold text-white">{c.algorithm_name}</div>
                      <div className="text-xs text-slate-400">{c.usage_scope}</div>
                      <div className="text-xs text-slate-300 mt-1">{c.assessment_note}</div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${c.bsi_tr_02102_compliant ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30" : "bg-rose-500/20 text-rose-300 border-rose-500/30"}`}>
                        {c.bsi_tr_02102_compliant ? "BSI-KONFORM" : "VERALTET"}
                      </span>
                      <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${c.pqc_ready ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/30" : "bg-slate-800 text-slate-400 border-slate-700"}`}>
                        {c.pqc_ready ? "PQC-BEREIT" : "KEIN PQC"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase text-cyan-300">EU-HSM Escrow Zusatzklausel (§ 18a)</h4>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(report.recommended_hsm_covenant);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 2000);
                    }}
                    className="rounded bg-cyan-600 px-3 py-1 text-xs text-white hover:bg-cyan-500"
                  >
                    {copied ? "✓ Kopiert!" : "📋 Klausel kopieren"}
                  </button>
                </div>
                <pre className="whitespace-pre-wrap font-sans text-xs text-slate-300 bg-slate-900/70 p-3 rounded-lg border border-slate-800">
                  {report.recommended_hsm_covenant}
                </pre>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

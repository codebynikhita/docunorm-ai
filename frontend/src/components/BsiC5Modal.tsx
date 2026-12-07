"use client";

import React, { useEffect, useState } from "react";
import { BsiC5AuditReport, auditBsiC5, downloadBsiC5Pdf, getLatestBsiC5 } from "@/lib/api";

interface BsiC5ModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BsiC5Modal: React.FC<BsiC5ModalProps> = ({ isOpen, onClose }) => {
  const [report, setReport] = useState<BsiC5AuditReport | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);

  const loadInitial = async () => {
    try {
      setIsLoading(true);
      const data = await getLatestBsiC5();
      setReport(data);
    } catch {
      const fresh = await auditBsiC5();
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
    provider: string,
    location: string,
    c5: boolean,
    euControl: boolean,
    rto: number,
    rpo: number
  ) => {
    try {
      setIsLoading(true);
      const res = await auditBsiC5({
        provider_name: provider,
        datacenter_location: location,
        has_valid_c5_type_ii: c5,
        eu_only_control_plane: euControl,
        rto_minutes: rto,
        rpo_minutes: rpo,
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
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/10 border border-teal-500/20 text-teal-400 font-bold text-xl">
              🏛️
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">
                BSI C5:2020 Typ II & Gaia-X Cloud-Souveränitäts-Auditor
              </h2>
              <p className="text-xs text-slate-400">
                ISAE 3000 Testierung über 6 BSI C5 Domänen (OIS, SP, KRY, OPS, BCM, COM) & DORA Art. 11 RTO/RPO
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
                  "Hetzner Online GmbH Sovereign Kubernetes (Falkenstein / Frankfurt)",
                  "Falkenstein (fsn1-dc14) & Nürnberg (nbg1) — Deutschland",
                  true,
                  true,
                  15,
                  5
                )
              }
              className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-300 hover:bg-emerald-500/20"
            >
              🇩🇪 Hetzner Falkenstein / Gaia-X
            </button>
            <button
              onClick={() =>
                runPreset(
                  "Legacy Offshore Single-AZ Host",
                  "us-west-2 Oregon",
                  false,
                  false,
                  240,
                  120
                )
              }
              className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs text-rose-300 hover:bg-rose-500/20"
            >
              ⚠️ Non-EEA ohne C5 Typ II
            </button>
          </div>
          <button
            onClick={async () => {
              setIsExporting(true);
              try {
                await downloadBsiC5Pdf();
              } finally {
                setIsExporting(false);
              }
            }}
            disabled={isExporting || isLoading}
            className="rounded-lg bg-teal-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-teal-500"
          >
            {isExporting ? "PDF..." : "⬇️ BSI C5 Zertifikat PDF"}
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[68vh] overflow-y-auto">
          {report && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <div className="text-xs text-slate-400 uppercase">Souveränitätsstufe</div>
                  <div className={`mt-2 text-base font-bold ${report.sovereignty_tier === "GAIA_X_SOVEREIGN" ? "text-emerald-400" : "text-rose-400"}`}>
                    {report.sovereignty_tier}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <div className="text-xs text-slate-400 uppercase">C5 Erfüllungsgrad</div>
                  <div className="mt-2 text-2xl font-bold text-teal-400">{report.overall_c5_score.toFixed(1)}%</div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <div className="text-xs text-slate-400 uppercase">ISAE 3000 & Gaia-X</div>
                  <div className={`mt-2 text-base font-bold ${report.gaia_x_compliant ? "text-emerald-400" : "text-amber-400"}`}>
                    {report.gaia_x_compliant ? "VOLL ZERTIFIZIERT" : "ABWEICHUNG"}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-xs text-slate-200">
                <span className="font-bold text-teal-300">Infrastruktur-Urteil: </span>
                {report.resilience_verdict_de}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {report.domains.map((d) => (
                  <div key={d.domain_code} className="rounded-xl border border-slate-800 bg-slate-950/50 p-4 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-bold text-teal-400">[{d.domain_code}]</span>
                      <span className={`font-bold ${d.status === "ATTESTED" ? "text-emerald-400" : "text-rose-400"}`}>
                        {d.status} ({d.controls_passed}/{d.controls_total})
                      </span>
                    </div>
                    <h4 className="text-sm font-semibold text-white">{d.domain_name_de}</h4>
                    <p className="text-xs text-slate-300">{d.evidence_note}</p>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

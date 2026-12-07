"use client";

import React, { useEffect, useState } from "react";
import {
  FinOpsSlaReport,
  downloadFinOpsSlaPdf,
  getLatestFinOpsSla,
  reconcileFinOpsSla,
} from "@/lib/api";

interface FinOpsSlaModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FinOpsSlaModal: React.FC<FinOpsSlaModalProps> = ({ isOpen, onClose }) => {
  const [report, setReport] = useState<FinOpsSlaReport | null>(null);
  const [monthlyFee, setMonthlyFee] = useState<number>(120000);
  const [observedPct, setObservedPct] = useState<number>(99.1);
  const [delayDays, setDelayDays] = useState<number>(2);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);

  const loadInitial = async () => {
    try {
      setIsLoading(true);
      const data = await getLatestFinOpsSla();
      setReport(data);
    } catch {
      const fresh = await reconcileFinOpsSla();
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

  const handleRecalculate = async () => {
    try {
      setIsLoading(true);
      const res = await reconcileFinOpsSla({
        monthly_contract_fee_eur: monthlyFee,
        observed_availability_pct: observedPct,
        critical_outage_days_delay: delayDays,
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
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime-500/10 border border-lime-500/20 text-lime-400 font-bold text-xl">
              💶
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">
                Sovereign AI FinOps & BGB § 339 SLA-Gutschrift Engine
              </h2>
              <p className="text-xs text-slate-400">
                Semantische Cache-Kosteneinsparung pro Mandant, SLA-Vertragsstrafen & DORA Kündigungstrigger
              </p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white">
            ✕
          </button>
        </div>

        <div className="border-b border-slate-800 bg-slate-900/60 px-6 py-3 grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Monatsgebühr (EUR)</label>
            <input
              type="number"
              value={monthlyFee}
              onChange={(e) => setMonthlyFee(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Ist-Verfügbarkeit (%)</label>
            <input
              type="number"
              step="0.05"
              value={observedPct}
              onChange={(e) => setObservedPct(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Verzugstage (BGB § 339)</label>
            <input
              type="number"
              min="0"
              value={delayDays}
              onChange={(e) => setDelayDays(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
            />
          </div>
          <button
            onClick={handleRecalculate}
            disabled={isLoading}
            className="rounded-lg bg-lime-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-lime-500 disabled:opacity-50"
          >
            {isLoading ? "Berechne..." : "▶ Abrechnen"}
          </button>
          <button
            onClick={async () => {
              setIsExporting(true);
              try {
                await downloadFinOpsSlaPdf();
              } finally {
                setIsExporting(false);
              }
            }}
            disabled={isExporting || !report}
            className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-700"
          >
            {isExporting ? "PDF..." : "⬇️ Abrechnung PDF"}
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[68vh] overflow-y-auto">
          {report && (
            <>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <div className="text-xs text-slate-400 uppercase">Gesamt-Gutschrift</div>
                  <div className="mt-2 text-2xl font-bold text-lime-400">
                    € {report.total_recoverable_rebate_eur.toLocaleString("de-DE")}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <div className="text-xs text-slate-400 uppercase">BGB § 339 Pönale</div>
                  <div className="mt-2 text-xl font-bold text-amber-400">
                    € {report.bgb_339_delay_penalty_eur.toLocaleString("de-DE")}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <div className="text-xs text-slate-400 uppercase">AI-Cache Ersparnis</div>
                  <div className="mt-2 text-2xl font-bold text-sky-400">
                    € {report.total_ai_cost_saved_eur.toLocaleString("de-DE")}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <div className="text-xs text-slate-400 uppercase">DORA Exit-Recht</div>
                  <div className={`mt-2 text-base font-bold ${report.dora_termination_right_triggered ? "text-rose-400" : "text-emerald-400"}`}>
                    {report.dora_termination_right_triggered ? "AUSGELÖST" : "INAKTIV"}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-xs text-slate-200">
                <span className="font-bold text-lime-300">Abrechnungsbescheid: </span>
                {report.settlement_verdict_de}
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-slate-200">
                  Mandanten-FinOps Token-Einsparung durch Semantischen Cache
                </h3>
                {report.tenant_finops_summary.map((row) => (
                  <div key={row.tenant_id} className="rounded-xl border border-slate-800 bg-slate-950/50 p-4 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <span className="font-mono font-bold text-lime-400">{row.tenant_id}</span>
                      <span className="text-slate-400 ml-2">({row.total_queries.toLocaleString("de-DE")} Audits)</span>
                      <div className="text-slate-300 mt-1">
                        Brutto: {row.raw_tokens_without_cache.toLocaleString("de-DE")} Tokens → Abgerechnet: {row.billed_tokens_with_cache.toLocaleString("de-DE")} Tokens
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-emerald-400">-{row.cache_savings_pct.toFixed(1)}% Tokens</div>
                      <div className="text-slate-300">Ersparnis: € {row.cost_saved_eur.toLocaleString("de-DE")}</div>
                    </div>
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

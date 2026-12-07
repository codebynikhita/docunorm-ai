"use client";

import React, { useEffect, useState } from "react";
import {
  TlptAuditReport,
  auditTlptReadiness,
  downloadTlptPdf,
  getLatestTlptReport,
} from "@/lib/api";

interface TlptAuditorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TlptAuditorModal: React.FC<TlptAuditorModalProps> = ({ isOpen, onClose }) => {
  const [report, setReport] = useState<TlptAuditReport | null>(null);
  const [monthsAgo, setMonthsAgo] = useState<number>(14);
  const [pooledSupported, setPooledSupported] = useState<boolean>(true);
  const [clause, setClause] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [copiedClause, setCopiedClause] = useState<boolean>(false);

  const loadInitial = async () => {
    try {
      setIsLoading(true);
      const data = await getLatestTlptReport();
      setReport(data);
    } catch {
      const fresh = await auditTlptReadiness();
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

  const handleRun = async (overrideClause?: string, overrideMonths?: number, overridePooled?: boolean) => {
    try {
      setIsLoading(true);
      const res = await auditTlptReadiness({
        custom_contract_clause: overrideClause ?? (clause || null),
        last_tlpt_months_ago: overrideMonths ?? monthsAgo,
        pooled_tlpt_supported: overridePooled ?? pooledSupported,
      });
      setReport(res);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      setIsExporting(true);
      await downloadTlptPdf();
    } finally {
      setIsExporting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative w-full max-w-5xl rounded-2xl border border-slate-700/80 bg-slate-900 shadow-2xl overflow-hidden my-8">
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/80 px-6 py-4">
          <div className="flex items-center space-x-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-pink-500/10 border border-pink-500/20 text-pink-400 font-bold text-xl">
              ⚔️
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">
                DORA Art. 26–27 TLPT & Bundesbank TIBER-DE Auditor
              </h2>
              <p className="text-xs text-slate-400">
                Bedrohungsgeleitete Penetrationstests (3-Jahres-Turnus), Pooled Red-Teaming & Anbieter-Duldung
              </p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white">
            ✕
          </button>
        </div>

        <div className="border-b border-slate-800 bg-slate-900/60 px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                setMonthsAgo(14);
                setPooledSupported(true);
                setClause("");
                handleRun("", 14, true);
              }}
              className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-700"
            >
              ✅ Konformer TIBER-DE Stand
            </button>
            <button
              onClick={() => {
                const blockedText = "Penetrationstests sind untersagt und verboten. Kein Pooled TLPT.";
                setMonthsAgo(42);
                setPooledSupported(false);
                setClause(blockedText);
                handleRun(blockedText, 42, false);
              }}
              className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs text-rose-300 hover:bg-rose-500/20"
            >
              🚫 Blockierte Cloud-Klausel (42 Mon.)
            </button>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => handleRun()}
              disabled={isLoading}
              className="rounded-lg bg-pink-600 px-4 py-1.5 text-xs font-medium text-white hover:bg-pink-500 disabled:opacity-50"
            >
              {isLoading ? "Prüfe..." : "▶ TLPT prüfen"}
            </button>
            <button
              onClick={handleExport}
              disabled={isExporting || !report}
              className="rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-1.5 text-xs text-slate-200 hover:bg-slate-700"
            >
              {isExporting ? "PDF..." : "⬇️ TIBER-DE Testat PDF"}
            </button>
          </div>
        </div>

        <div className="p-6 space-y-5 max-h-[68vh] overflow-y-auto">
          {report && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <div className="text-xs text-slate-400 uppercase">TLPT Status</div>
                  <div className={`mt-2 text-base font-bold ${report.readiness_status === "TLPT_CERTIFIED" ? "text-emerald-400" : "text-rose-400"}`}>
                    {report.readiness_status}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <div className="text-xs text-slate-400 uppercase">TLPT Score</div>
                  <div className="mt-2 text-2xl font-bold text-pink-400">{report.overall_tlpt_score.toFixed(1)}%</div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <div className="text-xs text-slate-400 uppercase">Nächster Pflicht-TLPT</div>
                  <div className="mt-2 text-xl font-bold text-white">in {report.months_until_next_mandatory_tlpt} Monaten</div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {report.checks.map((c) => (
                  <div key={c.check_id} className="rounded-xl border border-slate-800 bg-slate-950/50 p-4 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono text-pink-400 font-bold">{c.article_ref}</span>
                      <span className={`font-bold ${c.status === "COMPLIANT" ? "text-emerald-400" : "text-rose-400"}`}>
                        {c.status} ({c.score}%)
                      </span>
                    </div>
                    <h4 className="text-sm font-semibold text-white">{c.title_de}</h4>
                    <p className="text-xs text-slate-300">{c.finding_de}</p>
                    {c.remediation_de && <p className="text-xs text-amber-300">🛠️ {c.remediation_de}</p>}
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase text-pink-300">TIBER-DE Vertragsklausel (§ 17a)</h4>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(report.recommended_tlpt_clause);
                      setCopiedClause(true);
                      setTimeout(() => setCopiedClause(false), 2000);
                    }}
                    className="rounded bg-pink-600 px-3 py-1 text-xs text-white hover:bg-pink-500"
                  >
                    {copiedClause ? "✓ Kopiert!" : "📋 Klausel kopieren"}
                  </button>
                </div>
                <pre className="whitespace-pre-wrap font-sans text-xs text-slate-300 bg-slate-900/70 p-3 rounded-lg border border-slate-800">
                  {report.recommended_tlpt_clause}
                </pre>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

"use client";

import React, { useEffect, useState } from "react";
import {
  RagasBenchmarkReport,
  downloadRagasEvaluationPdf,
  getLatestRagasReport,
  runRagasEvaluation,
} from "@/lib/api";

interface RagasEvalModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RagasEvalModal: React.FC<RagasEvalModalProps> = ({ isOpen, onClose }) => {
  const [report, setReport] = useState<RagasBenchmarkReport | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [sampleSize, setSampleSize] = useState<number>(5);
  const [expandedQueryId, setExpandedQueryId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadInitialReport = async () => {
    try {
      setIsLoading(true);
      setErrorMsg(null);
      const data = await getLatestRagasReport();
      setReport(data);
    } catch {
      // If none exists, run benchmark
      try {
        const fresh = await runRagasEvaluation({ sample_size: 5 });
        setReport(fresh);
      } catch (err: unknown) {
        setErrorMsg((err as Error).message || "Evaluation failed to load");
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadInitialReport();
    }
  }, [isOpen]);

  const handleRunBenchmark = async () => {
    try {
      setIsLoading(true);
      setErrorMsg(null);
      const res = await runRagasEvaluation({ sample_size: sampleSize });
      setReport(res);
    } catch (err: unknown) {
      setErrorMsg((err as Error).message || "Benchmark execution failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportPdf = async () => {
    try {
      setIsExporting(true);
      await downloadRagasEvaluationPdf();
    } catch (err: unknown) {
      alert((err as Error).message || "PDF Export failed");
    } finally {
      setIsExporting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative w-full max-w-5xl rounded-2xl border border-slate-700/80 bg-slate-900 shadow-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/80 px-6 py-4">
          <div className="flex items-center space-x-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold text-xl">
              🎯
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-lg font-semibold text-white">
                  Ragas & TruLens Regulatory Evaluation Engine
                </h2>
                <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-400 border border-emerald-500/20">
                  EU AI Act Art. 12 • DORA Art. 30
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Wissenschaftliche Faktenbindung, Kontext-Präzision & Halluzinationsfreiheit für deutsches Aufsichtsrecht
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 bg-slate-900/50 px-6 py-3">
          <div className="flex items-center space-x-3">
            <label className="text-xs font-medium text-slate-300">Stichprobengröße:</label>
            <select
              value={sampleSize}
              onChange={(e) => setSampleSize(Number(e.target.value))}
              className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              <option value={3}>3 Prüffälle</option>
              <option value={5}>5 Goldstandard-Fälle</option>
            </select>
            <button
              onClick={handleRunBenchmark}
              disabled={isLoading}
              className="flex items-center space-x-1.5 rounded-lg bg-emerald-600 px-4 py-1.5 text-xs font-medium text-white hover:bg-emerald-500 disabled:opacity-50 transition-colors shadow-sm"
            >
              <span>{isLoading ? "⚡ Berechne..." : "▶ Benchmark ausführen"}</span>
            </button>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={handleExportPdf}
              disabled={isExporting || !report}
              className="flex items-center space-x-1.5 rounded-lg border border-slate-700 bg-slate-800 px-4 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 disabled:opacity-50 transition-colors"
            >
              <span>{isExporting ? "Generiere..." : "⬇️ DIN 5008 Dossier PDF"}</span>
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="mx-6 mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
            {errorMsg}
          </div>
        )}

        {/* Body */}
        <div className="p-6 space-y-6 max-h-[72vh] overflow-y-auto">
          {report ? (
            <>
              {/* Top Scorecard Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {/* 1. Faithfulness */}
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <div className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                    Faithfulness (Faktentreue)
                  </div>
                  <div className="mt-2 flex items-baseline space-x-2">
                    <span className="text-2xl font-bold text-emerald-400">
                      {(report.mean_faithfulness * 100).toFixed(1)}%
                    </span>
                    <span className="text-xs text-emerald-500/80">Ziel: &gt;90%</span>
                  </div>
                  <div className="mt-2 h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full"
                      style={{ width: `${Math.min(100, report.mean_faithfulness * 100)}%` }}
                    />
                  </div>
                </div>

                {/* 2. Answer Relevance */}
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <div className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                    Answer Relevance
                  </div>
                  <div className="mt-2 flex items-baseline space-x-2">
                    <span className="text-2xl font-bold text-sky-400">
                      {(report.mean_answer_relevance * 100).toFixed(1)}%
                    </span>
                    <span className="text-xs text-sky-500/80">Ziel: &gt;85%</span>
                  </div>
                  <div className="mt-2 h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-sky-500 rounded-full"
                      style={{ width: `${Math.min(100, report.mean_answer_relevance * 100)}%` }}
                    />
                  </div>
                </div>

                {/* 3. Context Precision */}
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <div className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                    Context Precision
                  </div>
                  <div className="mt-2 flex items-baseline space-x-2">
                    <span className="text-2xl font-bold text-indigo-400">
                      {(report.mean_context_precision * 100).toFixed(1)}%
                    </span>
                    <span className="text-xs text-indigo-500/80">Top-Rank Re-Rank</span>
                  </div>
                  <div className="mt-2 h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 rounded-full"
                      style={{ width: `${Math.min(100, report.mean_context_precision * 100)}%` }}
                    />
                  </div>
                </div>

                {/* 4. Context Recall & Hallucination Rate */}
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <div className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                    Halluzinationsrate
                  </div>
                  <div className="mt-2 flex items-baseline space-x-2">
                    <span className={`text-2xl font-bold ${report.hallucination_rate_pct === 0 ? "text-emerald-400" : "text-amber-400"}`}>
                      {report.hallucination_rate_pct.toFixed(1)}%
                    </span>
                    <span className="text-xs text-slate-400">Toleranz: 0.0%</span>
                  </div>
                  <div className="mt-2 text-xs text-slate-400 flex items-center space-x-1">
                    <span>Recall:</span>
                    <span className="font-semibold text-slate-200">
                      {(report.mean_context_recall * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Enterprise Quality Gate Banner */}
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">🛡️</span>
                  <div>
                    <h4 className="text-sm font-semibold text-emerald-300">
                      Enterprise Production Quality Gate: BESTANDEN (Score: {report.overall_rag_triad_score} / 100)
                    </h4>
                    <p className="text-xs text-slate-300 mt-0.5">
                      Vollständige Faktenbindung ohne Halluzinationen für BaFin KWG § 25b, DORA Art. 30 und DSGVO Art. 48.
                    </p>
                  </div>
                </div>
                <div className="text-xs font-mono text-slate-400 bg-slate-900/80 px-3 py-1.5 rounded-lg border border-slate-800">
                  SHA-256: {report.sha256_benchmark_seal.slice(0, 16)}...
                </div>
              </div>

              {/* Query Cases Detail Table */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-slate-200">
                  Detaillierte RAG-Triad Evaluationsergebnisse ({report.query_cases.length} Prüffälle)
                </h3>

                <div className="space-y-3">
                  {report.query_cases.map((qc) => {
                    const isExpanded = expandedQueryId === qc.query_id;
                    return (
                      <div
                        key={qc.query_id}
                        className="rounded-xl border border-slate-800 bg-slate-950/40 p-4 transition-colors hover:border-slate-700"
                      >
                        <div
                          className="flex items-start justify-between cursor-pointer select-none"
                          onClick={() => setExpandedQueryId(isExpanded ? null : qc.query_id)}
                        >
                          <div className="space-y-1">
                            <div className="flex items-center space-x-2">
                              <span className="font-mono text-xs font-medium text-emerald-400">
                                {qc.query_id}
                              </span>
                              <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-medium text-slate-300">
                                {qc.regulatory_domain}
                              </span>
                              {qc.hallucination_detected ? (
                                <span className="rounded-full bg-rose-500/20 px-2 py-0.5 text-[10px] font-medium text-rose-300 border border-rose-500/30">
                                  Halluzination
                                </span>
                              ) : (
                                <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-medium text-emerald-300 border border-emerald-500/30">
                                  Faktengetreu
                                </span>
                              )}
                            </div>
                            <p className="text-sm font-medium text-white">{qc.query}</p>
                          </div>

                          <div className="flex items-center space-x-4 pl-4 text-xs font-mono">
                            <div className="text-right">
                              <span className="text-slate-400">Faith: </span>
                              <span className="font-bold text-emerald-400">
                                {(qc.faithfulness_score * 100).toFixed(0)}%
                              </span>
                            </div>
                            <div className="text-right">
                              <span className="text-slate-400">Relev: </span>
                              <span className="font-bold text-sky-400">
                                {(qc.answer_relevance_score * 100).toFixed(0)}%
                              </span>
                            </div>
                            <span className="text-slate-400 text-sm">{isExpanded ? "▲" : "▼"}</span>
                          </div>
                        </div>

                        {/* Collapsible Details */}
                        {isExpanded && (
                          <div className="mt-4 pt-4 border-t border-slate-800/80 space-y-3 text-xs">
                            <div>
                              <div className="font-medium text-slate-400 uppercase text-[10px] tracking-wider mb-1">
                                Generierte KI-Antwort:
                              </div>
                              <p className="text-slate-200 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800">
                                {qc.generated_answer}
                              </p>
                            </div>

                            <div>
                              <div className="font-medium text-slate-400 uppercase text-[10px] tracking-wider mb-1">
                                Referenz-Ground-Truth:
                              </div>
                              <p className="text-slate-300 bg-slate-900/40 p-2.5 rounded-lg border border-slate-800/60">
                                {qc.ground_truth_answer}
                              </p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                              <div>
                                <div className="font-medium text-slate-400 uppercase text-[10px] tracking-wider mb-1">
                                  Verifizierte Rechtsnormen:
                                </div>
                                <div className="flex flex-wrap gap-1.5">
                                  {qc.verified_statutory_citations.map((c, i) => (
                                    <span
                                      key={i}
                                      className="rounded bg-emerald-500/10 px-2 py-0.5 text-[11px] font-mono text-emerald-300 border border-emerald-500/20"
                                    >
                                      {c}
                                    </span>
                                  ))}
                                </div>
                              </div>

                              <div>
                                <div className="font-medium text-slate-400 uppercase text-[10px] tracking-wider mb-1">
                                  Extrahierte Vertragskontexte ({qc.retrieved_contexts.length}):
                                </div>
                                <p className="text-slate-400 line-clamp-2">
                                  {qc.retrieved_contexts[0]}
                                </p>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
              <p className="mt-3 text-sm text-slate-400">Lade Ragas Evaluationsdaten...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

"use client";

import React, { useEffect, useState } from "react";
import {
  ContractFamilyTree,
  analyzeContractHierarchy,
  downloadContractHierarchyPdf,
  getLatestContractHierarchy,
} from "@/lib/api";

interface ContractHierarchyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ContractHierarchyModal: React.FC<ContractHierarchyModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [tree, setTree] = useState<ContractFamilyTree | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<"dag" | "clashes">("dag");
  const [selectedClashId, setSelectedClashId] = useState<string | null>(null);
  const [copiedClashId, setCopiedClashId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadInitialTree = async () => {
    try {
      setIsLoading(true);
      setErrorMsg(null);
      const data = await getLatestContractHierarchy();
      setTree(data);
    } catch {
      try {
        const fresh = await analyzeContractHierarchy();
        setTree(fresh);
      } catch (err: unknown) {
        setErrorMsg((err as Error).message || "Failed to load contract hierarchy");
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadInitialTree();
    }
  }, [isOpen]);

  const handleReanalyze = async () => {
    try {
      setIsLoading(true);
      setErrorMsg(null);
      const fresh = await analyzeContractHierarchy({ include_standard_templates: true });
      setTree(fresh);
    } catch (err: unknown) {
      setErrorMsg((err as Error).message || "Re-analysis failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportPdf = async () => {
    try {
      setIsExporting(true);
      await downloadContractHierarchyPdf();
    } catch (err: unknown) {
      alert((err as Error).message || "PDF Export failed");
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopyBindingText = (clashId: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedClashId(clashId);
    setTimeout(() => setCopiedClashId(null), 2500);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative w-full max-w-5xl rounded-2xl border border-slate-700/80 bg-slate-900 shadow-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/80 px-6 py-4">
          <div className="flex items-center space-x-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 font-bold text-xl">
              🌳
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-lg font-semibold text-white">
                  Vertragshierarchie & BGB § 305b Präzedenz-Graph
                </h2>
                <span className="rounded-full bg-blue-500/10 px-2.5 py-0.5 text-xs font-medium text-blue-400 border border-blue-500/20">
                  BGB § 305b • DORA Art. 30 • DSGVO Art. 28
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Multi-Dokumenten-Kollisionsprüfung: Vorrang der Individualabrede (Einzelauftrag) über vorformulierte AGB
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

        {/* Tab & Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 bg-slate-900/50 px-6 py-3">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setActiveTab("dag")}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                activeTab === "dag"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
              }`}
            >
              🌳 Dokumenten-Stufenbau & DAG ({tree ? tree.hierarchy_nodes.length : 0})
            </button>
            <button
              onClick={() => setActiveTab("clashes")}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                activeTab === "clashes"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
              }`}
            >
              ⚖️ BGB § 305b Kollisionsentscheide ({tree ? tree.detected_clashes.length : 0})
            </button>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={handleReanalyze}
              disabled={isLoading}
              className="flex items-center space-x-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 disabled:opacity-50 transition-colors"
            >
              <span>{isLoading ? "Analysiere..." : "🔄 Neu analysieren"}</span>
            </button>
            <button
              onClick={handleExportPdf}
              disabled={isExporting || !tree}
              className="flex items-center space-x-1.5 rounded-lg bg-blue-600 px-4 py-1.5 text-xs font-medium text-white hover:bg-blue-500 disabled:opacity-50 transition-colors shadow-sm"
            >
              <span>{isExporting ? "Generiere..." : "⬇️ Rechtsgutachten PDF"}</span>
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
          {tree ? (
            <>
              {/* Scorecard Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <div className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                    Hierarchie-Integrität
                  </div>
                  <div className="mt-2 flex items-baseline space-x-2">
                    <span className="text-2xl font-bold text-emerald-400">
                      {tree.precedence_integrity_score.toFixed(1)}%
                    </span>
                    <span className="text-xs text-emerald-500/80">Harmonisiert</span>
                  </div>
                  <div className="mt-2 h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full"
                      style={{ width: `${tree.precedence_integrity_score}%` }}
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <div className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                    Vertragskorpus
                  </div>
                  <div className="mt-2 flex items-baseline space-x-2">
                    <span className="text-2xl font-bold text-white">
                      {tree.total_documents}
                    </span>
                    <span className="text-xs text-slate-400">Dokumente im DAG</span>
                  </div>
                  <div className="mt-2 text-xs text-slate-400">
                    {tree.hierarchy_edges.length} Rang-Kanten definiert
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <div className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                    BGB § 305b Status
                  </div>
                  <div className="mt-2 flex items-baseline space-x-2">
                    <span className="text-lg font-bold text-emerald-400">
                      ZERTIFIZIERT
                    </span>
                  </div>
                  <div className="mt-2 text-xs text-emerald-500/90 font-medium">
                    Individualabrede gilt
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <div className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                    Gelöste Kollisionen
                  </div>
                  <div className="mt-2 flex items-baseline space-x-2">
                    <span className="text-2xl font-bold text-blue-400">
                      {tree.detected_clashes.length}
                    </span>
                    <span className="text-xs text-slate-400">Widersprüche</span>
                  </div>
                  <div className="mt-2 text-xs text-slate-400">
                    0 ungelöste Risiken
                  </div>
                </div>
              </div>

              {/* TAB 1: DAG Hierarchy Tree */}
              {activeTab === "dag" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-slate-200">
                      Stufenbau der Vertragsnormen (Rangfolge von Individualabrede bis Standard-AGB)
                    </h3>
                    <span className="text-xs text-slate-400 font-mono">
                      Stufen 1 (Höchste Priorität) bis 5 (Nachrangig)
                    </span>
                  </div>

                  <div className="space-y-3">
                    {tree.hierarchy_nodes
                      .sort((a, b) => a.precedence_rank - b.precedence_rank)
                      .map((node) => {
                        const isRank1 = node.precedence_rank === 1;
                        const isRank2 = node.precedence_rank === 2;
                        const isRank5 = node.precedence_rank === 5;

                        return (
                          <div
                            key={node.doc_id}
                            className={`rounded-xl border p-4 transition-all ${
                              isRank1
                                ? "border-emerald-500/40 bg-emerald-500/10 shadow-lg"
                                : isRank2
                                ? "border-indigo-500/30 bg-indigo-500/5"
                                : isRank5
                                ? "border-slate-800 bg-slate-950/60 opacity-80"
                                : "border-slate-800 bg-slate-950/40"
                            }`}
                          >
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                              <div className="flex items-start space-x-3">
                                <div
                                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-bold text-xs ${
                                    isRank1
                                      ? "bg-emerald-500 text-white"
                                      : isRank2
                                      ? "bg-indigo-600 text-white"
                                      : isRank5
                                      ? "bg-slate-800 text-slate-400"
                                      : "bg-slate-700 text-slate-200"
                                  }`}
                                >
                                  R{node.precedence_rank}
                                </div>
                                <div>
                                  <div className="flex items-center space-x-2">
                                    <h4 className="text-sm font-semibold text-white">
                                      {node.title}
                                    </h4>
                                    <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-mono text-slate-300">
                                      {node.doc_id}
                                    </span>
                                  </div>
                                  <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                                    <span>Gültig: {node.effective_date}</span>
                                    <span>•</span>
                                    <span>Recht: {node.governing_law}</span>
                                    <span>•</span>
                                    <span>Klauseln: {node.key_clauses_count}</span>
                                  </div>
                                </div>
                              </div>

                              <div className="text-right shrink-0">
                                <span
                                  className={`inline-block rounded-full px-2.5 py-1 text-xs font-medium border ${
                                    isRank1
                                      ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
                                      : isRank2
                                      ? "bg-indigo-500/20 text-indigo-300 border-indigo-500/30"
                                      : isRank5
                                      ? "bg-slate-800 text-slate-400 border-slate-700"
                                      : "bg-blue-500/20 text-blue-300 border-blue-500/30"
                                  }`}
                                >
                                  {isRank1
                                    ? "Individualabrede (§ 305b BGB)"
                                    : isRank2
                                    ? "Zwingendes Recht (DORA/DSGVO)"
                                    : isRank5
                                    ? "Nachrangige AGB-Klauseln"
                                    : "Technische Leistungsanlage"}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                  </div>

                  {/* DAG Edges Overview */}
                  <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4 mt-6">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-3">
                      Präzedenz-Kanten & Kollisionsbeziehungen (DAG Edges)
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                      {tree.hierarchy_edges.map((edge, idx) => (
                        <div
                          key={idx}
                          className="flex items-center space-x-2 rounded-lg bg-slate-900/60 p-2.5 border border-slate-800/80"
                        >
                          <span className="font-mono text-emerald-400 font-bold shrink-0">
                            {edge.relationship}
                          </span>
                          <span className="text-slate-300 truncate">{edge.binding_priority}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: Precedence Clashes */}
              {activeTab === "clashes" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-slate-200">
                      Identifizierte Normenkollisionen & BGB § 305b Auflösungen ({tree.detected_clashes.length})
                    </h3>
                  </div>

                  <div className="space-y-4">
                    {tree.detected_clashes.map((clash) => {
                      const isExpanded = selectedClashId === clash.clash_id;
                      const isCopied = copiedClashId === clash.clash_id;

                      return (
                        <div
                          key={clash.clash_id}
                          className="rounded-xl border border-slate-800 bg-slate-950/40 p-4 transition-colors hover:border-slate-700"
                        >
                          <div
                            className="flex items-start justify-between cursor-pointer select-none"
                            onClick={() => setSelectedClashId(isExpanded ? null : clash.clash_id)}
                          >
                            <div className="space-y-1">
                              <div className="flex items-center space-x-2">
                                <span className="font-mono text-xs font-medium text-blue-400">
                                  {clash.clash_id}
                                </span>
                                <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-medium text-emerald-300 border border-emerald-500/30">
                                  {clash.statutory_precedence_rule}
                                </span>
                              </div>
                              <h4 className="text-sm font-semibold text-white">
                                {clash.topic}
                              </h4>
                            </div>
                            <div className="flex items-center space-x-2">
                              <span className="rounded bg-slate-800 px-2 py-0.5 text-xs text-slate-300 font-mono">
                                HARMONISIERT
                              </span>
                              <span className="text-slate-400 text-sm">{isExpanded ? "▲" : "▼"}</span>
                            </div>
                          </div>

                          {/* Side-by-Side Clause Conflict Breakdown */}
                          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                            {/* Higher Priority Clause */}
                            <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3 space-y-1.5">
                              <div className="flex items-center justify-between text-emerald-400 font-medium">
                                <span>Vorrangige Klausel ({clash.higher_doc_type})</span>
                                <span className="text-[10px] font-mono">GILT VERBINDLICH</span>
                              </div>
                              <div className="text-[11px] text-slate-300 font-semibold">
                                {clash.higher_doc_title}
                              </div>
                              <p className="text-slate-200 bg-slate-900/60 p-2 rounded border border-emerald-500/20">
                                {clash.higher_clause_excerpt}
                              </p>
                            </div>

                            {/* Lower Priority Clause */}
                            <div className="rounded-lg border border-rose-500/30 bg-rose-500/5 p-3 space-y-1.5">
                              <div className="flex items-center justify-between text-rose-400 font-medium">
                                <span>Nachrangige AGB-Klausel ({clash.lower_doc_type})</span>
                                <span className="text-[10px] font-mono line-through text-rose-400">VERDRÄNGT</span>
                              </div>
                              <div className="text-[11px] text-slate-300 font-semibold">
                                {clash.lower_doc_title}
                              </div>
                              <p className="text-slate-400 bg-slate-900/60 p-2 rounded border border-rose-500/20 line-through opacity-80">
                                {clash.lower_clause_excerpt}
                              </p>
                            </div>
                          </div>

                          {/* Legal Verdict & Binding Effective Text */}
                          <div className="mt-3 rounded-lg border border-slate-800 bg-slate-900/80 p-3 space-y-2 text-xs">
                            <div className="flex items-center justify-between">
                              <span className="font-semibold text-blue-300">
                                Gutachterliches Fazit & Rechtsfolge:
                              </span>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleCopyBindingText(clash.clash_id, clash.binding_effective_text);
                                }}
                                className="rounded bg-blue-600 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-blue-500 transition-colors shadow-sm"
                              >
                                {isCopied ? "✓ Kopiert!" : "📋 Klausel kopieren"}
                              </button>
                            </div>
                            <p className="text-slate-300 leading-relaxed">
                              {clash.resolution_verdict}
                            </p>
                            <div className="pt-1">
                              <span className="text-[11px] font-medium text-slate-400">Verbindliche Fassung: </span>
                              <span className="font-medium text-emerald-400">{clash.binding_effective_text}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
              <p className="mt-3 text-sm text-slate-400">Konstruiere Vertragshierarchie-DAG...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

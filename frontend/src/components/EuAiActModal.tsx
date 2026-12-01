"use client";

import React, { useEffect, useState } from "react";
import {
  EuAiActConformityReport,
  analyzeEuAiActConformity,
  downloadEuAiActPdf,
  getLatestEuAiActReport,
} from "@/lib/api";

interface EuAiActModalProps {
  isOpen: boolean;
  onClose: () => void;
  documentId?: string;
  documentFilename?: string;
}

const PRESET_SCENARIOS = [
  {
    id: "compliant",
    label: "✅ Souveräne Bank-KI (DocuNorm Reference)",
    systemName: "DocuNorm Enterprise Compliance LLM & Kredit-Vertragsprüfer",
    clause: "",
  },
  {
    id: "blackbox",
    label: "⚠️ Mangelhafte US-SaaS Black-Box Klausel",
    systemName: "External Cloud Scoring Engine v3",
    clause:
      "Die KI-Auswertung erfolgt im proprietären Black-Box-Verfahren ohne Erklärbarkeit. Entscheidungen werden vollautomatisiert ohne menschliches Eingriffsrecht getroffen. Der Anbieter speichert keine Protokolle nach 24 Stunden und schließt Art. 25 Dokumentationspflichten sowie Gewährleistung ('as-is') vollständig aus.",
  },
  {
    id: "prohibited",
    label: "🚫 Verbotene KI-Praxis (Art. 5 Social Scoring)",
    systemName: "Automated Workforce & Credit Behavior Profiler",
    clause:
      "Das System führt ein automatisiertes Social Scoring der Kreditwürdigkeit mittels Emotionserkennung am Arbeitsplatz und biometrischer Echtzeit-Analyse durch.",
  },
];

export const EuAiActModal: React.FC<EuAiActModalProps> = ({
  isOpen,
  onClose,
  documentId,
  documentFilename,
}) => {
  const [report, setReport] = useState<EuAiActConformityReport | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<"articles" | "fria">("articles");
  const [systemName, setSystemName] = useState<string>(PRESET_SCENARIOS[0].systemName);
  const [customClause, setCustomClause] = useState<string>(PRESET_SCENARIOS[0].clause);
  const [copiedAddendum, setCopiedAddendum] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadInitialReport = async () => {
    try {
      setIsLoading(true);
      setErrorMsg(null);
      const data = await getLatestEuAiActReport();
      setReport(data);
    } catch {
      try {
        const fresh = await analyzeEuAiActConformity({
          system_name: systemName,
          document_id: documentId || null,
        });
        setReport(fresh);
      } catch (err: unknown) {
        setErrorMsg((err as Error).message || "Failed to load EU AI Act audit");
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadInitialReport();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const handleRunAudit = async (overrideSystem?: string, overrideClause?: string) => {
    try {
      setIsLoading(true);
      setErrorMsg(null);
      const res = await analyzeEuAiActConformity({
        system_name: overrideSystem ?? systemName,
        document_id: documentId || null,
        custom_clause_text: overrideClause ?? (customClause || null),
      });
      setReport(res);
    } catch (err: unknown) {
      setErrorMsg((err as Error).message || "Audit execution failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectPreset = (presetId: string) => {
    const found = PRESET_SCENARIOS.find((p) => p.id === presetId);
    if (!found) return;
    setSystemName(found.systemName);
    setCustomClause(found.clause);
    handleRunAudit(found.systemName, found.clause);
  };

  const handleExportPdf = async () => {
    try {
      setIsExporting(true);
      await downloadEuAiActPdf();
    } catch (err: unknown) {
      alert((err as Error).message || "PDF Export failed");
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopyAddendum = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedAddendum(true);
    setTimeout(() => setCopiedAddendum(false), 2500);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative w-full max-w-5xl rounded-2xl border border-slate-700/80 bg-slate-900 shadow-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/80 px-6 py-4">
          <div className="flex items-center space-x-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10 border border-violet-500/20 text-violet-400 font-bold text-xl">
              🇪🇺
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-lg font-semibold text-white">
                  EU AI Act (VO 2024/1689) & BaFin MaRisk AT 7.2 Auditor
                </h2>
                <span className="rounded-full bg-violet-500/10 px-2.5 py-0.5 text-xs font-medium text-violet-400 border border-violet-500/20">
                  Anhang III • Art. 27 FRIA • Art. 47 CE
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Hochrisiko-Klassifizierung, Art. 5 Verbotsprüfung & Grundrechte-Folgenabschätzung{" "}
                {documentFilename ? `• Kontext: ${documentFilename}` : ""}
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

        {/* Scenario & Action Bar */}
        <div className="border-b border-slate-800 bg-slate-900/60 px-6 py-3 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {PRESET_SCENARIOS.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => handleSelectPreset(preset.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
                    systemName === preset.systemName
                      ? "bg-violet-600/20 text-violet-300 border-violet-500/40"
                      : "bg-slate-800/70 text-slate-300 border-slate-700 hover:bg-slate-800"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => handleRunAudit()}
                disabled={isLoading}
                className="rounded-lg bg-violet-600 px-4 py-1.5 text-xs font-medium text-white hover:bg-violet-500 disabled:opacity-50 transition-colors"
              >
                {isLoading ? "Prüfe..." : "▶ Konformität prüfen"}
              </button>
              <button
                onClick={handleExportPdf}
                disabled={isExporting || !report}
                className="rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 disabled:opacity-50 transition-colors"
              >
                {isExporting ? "Generiere..." : "⬇️ Art. 47 Konformitätserklärung PDF"}
              </button>
            </div>
          </div>

          <textarea
            value={customClause}
            onChange={(e) => setCustomClause(e.target.value)}
            rows={2}
            placeholder="Optionale KI-Anbietervertragsklausel zur Prüfung auf Art. 5 / Art. 14 / Art. 25 Mängel einfügen..."
            className="w-full rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-violet-500"
          />
        </div>

        {errorMsg && (
          <div className="mx-6 mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
            {errorMsg}
          </div>
        )}

        {/* Body */}
        <div className="p-6 space-y-6 max-h-[68vh] overflow-y-auto">
          {report ? (
            <>
              {/* Prohibited Practices / Contractual Gap Alert Banners */}
              {report.prohibited_practices_detected.length > 0 && (
                <div className="rounded-xl border border-rose-500/50 bg-rose-500/15 p-4 space-y-1">
                  <div className="text-xs font-bold text-rose-300 uppercase">
                    🚫 ART. 5 EU AI ACT VERBOTSTATBESTAND ERKANNT (SOFORTIGER EINSATZSTOPP)
                  </div>
                  <ul className="list-disc pl-5 text-xs text-rose-200 space-y-0.5">
                    {report.prohibited_practices_detected.map((p, idx) => (
                      <li key={idx}>{p}</li>
                    ))}
                  </ul>
                </div>
              )}

              {report.contract_gap_warnings.length > 0 && (
                <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 space-y-1">
                  <div className="text-xs font-bold text-amber-300 uppercase">
                    ⚠️ Vertragliche KI-Compliance-Mängel (Art. 10 / 12 / 14 / 25)
                  </div>
                  <ul className="list-disc pl-5 text-xs text-amber-200 space-y-0.5">
                    {report.contract_gap_warnings.map((w, idx) => (
                      <li key={idx}>{w}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* 4 KPI Scorecard Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <div className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                    Risikoklasse
                  </div>
                  <div className="mt-2">
                    <span
                      className={`inline-block rounded-full px-2.5 py-1 text-xs font-bold border ${
                        report.risk_tier === "UNACCEPTABLE_RISK"
                          ? "bg-rose-500/20 text-rose-300 border-rose-500/40"
                          : "bg-violet-500/20 text-violet-300 border-violet-500/40"
                      }`}
                    >
                      {report.risk_tier}
                    </span>
                  </div>
                  <div className="mt-2 text-[11px] text-slate-400 truncate">
                    {report.annex_iii_domain}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <div className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                    Konformitäts-Score
                  </div>
                  <div className="mt-2 flex items-baseline space-x-2">
                    <span
                      className={`text-2xl font-bold ${
                        report.overall_conformity_score >= 85
                          ? "text-emerald-400"
                          : report.overall_conformity_score >= 55
                          ? "text-amber-400"
                          : "text-rose-400"
                      }`}
                    >
                      {report.overall_conformity_score.toFixed(1)}%
                    </span>
                    <span className="text-xs text-slate-400">Ziel: &ge;85%</span>
                  </div>
                  <div className="mt-2 h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        report.overall_conformity_score >= 85 ? "bg-emerald-500" : "bg-amber-500"
                      }`}
                      style={{ width: `${report.overall_conformity_score}%` }}
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <div className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                    Art. 47 CE-Freigabe
                  </div>
                  <div className="mt-2">
                    <span
                      className={`text-base font-bold ${
                        report.ce_conformity_ready ? "text-emerald-400" : "text-rose-400"
                      }`}
                    >
                      {report.ce_conformity_ready ? "ERTEILT (CE-BEREIT)" : "GESPERRT (NACHBESSERN)"}
                    </span>
                  </div>
                  <div className="mt-2 text-[11px] text-slate-400">
                    BaFin MaRisk AT 7.2 geprüft
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <div className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                    Art. 27 FRIA & Seal
                  </div>
                  <div className="mt-2 text-base font-bold text-sky-400">
                    {report.fria_assessment.length} EU-GRCh Prüffelder
                  </div>
                  <div className="mt-2 text-[10px] font-mono text-slate-500 truncate">
                    SHA: {report.sha256_conformity_seal.slice(0, 18)}...
                  </div>
                </div>
              </div>

              {/* Subtabs */}
              <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
                <button
                  onClick={() => setActiveTab("articles")}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    activeTab === "articles"
                      ? "bg-violet-600 text-white"
                      : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                  }`}
                >
                  📋 Art. 9–50 Pflichtenmatrix ({report.article_checks.length})
                </button>
                <button
                  onClick={() => setActiveTab("fria")}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    activeTab === "fria"
                      ? "bg-violet-600 text-white"
                      : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                  }`}
                >
                  ⚖️ Grundrechte-Folgenabschätzung (FRIA Art. 27) & Musterklausel
                </button>
              </div>

              {activeTab === "articles" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {report.article_checks.map((chk) => {
                    const isOk = chk.status === "COMPLIANT";
                    const isPartial = chk.status === "PARTIAL_GAP";
                    return (
                      <div
                        key={chk.check_id}
                        className={`rounded-xl border p-4 space-y-2 ${
                          isOk
                            ? "border-slate-800 bg-slate-950/50"
                            : isPartial
                            ? "border-amber-500/30 bg-amber-500/5"
                            : "border-rose-500/40 bg-rose-500/10"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-bold text-violet-400">
                            {chk.article_ref}
                          </span>
                          <div className="flex items-center space-x-2">
                            <span className="font-mono text-xs text-slate-300">
                              {chk.score.toFixed(0)}%
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold border ${
                                isOk
                                  ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
                                  : isPartial
                                  ? "bg-amber-500/20 text-amber-300 border-amber-500/30"
                                  : "bg-rose-500/20 text-rose-300 border-rose-500/30"
                              }`}
                            >
                              {chk.status}
                            </span>
                          </div>
                        </div>
                        <h4 className="text-sm font-semibold text-white">{chk.title_de}</h4>
                        <p className="text-xs text-slate-400">{chk.statutory_mandate_de}</p>
                        <div className="rounded-lg bg-slate-900/80 border border-slate-800 p-2.5 text-xs text-slate-200">
                          {chk.contractual_evidence}
                        </div>
                        {chk.remediation_action_de && (
                          <div className="text-xs text-amber-300 font-medium pt-1">
                            🛠️ Maßnahme: {chk.remediation_action_de}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {activeTab === "fria" && (
                <div className="space-y-5">
                  <div className="space-y-3">
                    <h3 className="text-sm font-semibold text-slate-200">
                      Grundrechte-Folgenabschätzung gem. Art. 27 VO (EU) 2024/1689
                    </h3>
                    {report.fria_assessment.map((fria) => (
                      <div
                        key={fria.dimension_id}
                        className="rounded-xl border border-slate-800 bg-slate-950/50 p-4 space-y-1.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold text-white">
                            {fria.dimension_id}: {fria.fundamental_right}
                          </span>
                          <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300 border border-emerald-500/30">
                            Restrisiko: {fria.residual_risk_level}
                          </span>
                        </div>
                        <div className="text-xs text-slate-400">
                          Betroffene Gruppen: {fria.affected_groups}
                        </div>
                        <div className="text-xs text-emerald-300 pt-1">
                          Schutzmaßnahme: {fria.mitigation_covenant}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Recommended Addendum Clause */}
                  <div className="rounded-xl border border-violet-500/30 bg-violet-500/5 p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-violet-300">
                        Verbindliche KI-Compliance-Musterklausel (Art. 25 / Art. 14 / MaRisk AT 7.2)
                      </h4>
                      <button
                        onClick={() => handleCopyAddendum(report.recommended_ai_addendum_clause)}
                        className="rounded-lg bg-violet-600 px-3 py-1 text-xs font-medium text-white hover:bg-violet-500 transition-colors"
                      >
                        {copiedAddendum ? "✓ Kopiert!" : "📋 Klausel kopieren"}
                      </button>
                    </div>
                    <pre className="whitespace-pre-wrap font-sans text-xs text-slate-200 bg-slate-950/70 p-3 rounded-lg border border-slate-800 leading-relaxed">
                      {report.recommended_ai_addendum_clause}
                    </pre>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
              <p className="mt-3 text-sm text-slate-400">Prüfe EU AI Act Konformität...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

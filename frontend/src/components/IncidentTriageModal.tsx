"use client";

import React, { useEffect, useState } from "react";
import {
  IncidentTriageReport,
  IncidentTriageRequest,
  classifyIctIncident,
  downloadIncidentPdf,
  downloadIncidentXml,
  getLatestIncidentTriage,
} from "@/lib/api";

interface IncidentTriageModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const INCIDENT_PRESETS: Array<{ id: string; label: string; payload: IncidentTriageRequest }> = [
  {
    id: "major_compliant",
    label: "🚨 Schwerwiegender Core-Banking Vorfall (2h SLA)",
    payload: {
      incident_title: "Ransomware-Vorfall & API-Gateway Ausfall Core-Banking Hosting",
      service_name: "SEPA Instant Payment & Kernbank-Ledger (Kritische Funktion)",
      affected_clients_pct: 12.5,
      affected_clients_count: 145000,
      downtime_hours: 4.5,
      economic_impact_eur: 280000,
      critical_function_impacted: true,
      confidentiality_data_loss: true,
      cross_border_eu_states: 3,
      vendor_notification_sla_hours: 2.0,
    },
  },
  {
    id: "sla_breach",
    label: "⚠️ US-Cloud Vorfall mit 48h Vertrags-SLA Verstoß",
    payload: {
      incident_title: "Multiregionaler KMS Schlüssel-Ausfall & Verzögerte Meldung",
      service_name: "Kreditkarten-Authorisierung & HSM-Signatur",
      affected_clients_pct: 16.0,
      affected_clients_count: 210000,
      downtime_hours: 6.0,
      economic_impact_eur: 420000,
      critical_function_impacted: true,
      confidentiality_data_loss: false,
      cross_border_eu_states: 4,
      vendor_notification_sla_hours: 48.0,
    },
  },
  {
    id: "minor",
    label: "🟢 Interner Kleinvorfall (< Schwellenwert)",
    payload: {
      incident_title: "Latenzspitze Test- & Staging-Cluster",
      service_name: "Interne Entwicklungs-Umgebung (Nicht kritisch)",
      affected_clients_pct: 0.2,
      affected_clients_count: 120,
      downtime_hours: 0.5,
      economic_impact_eur: 2500,
      critical_function_impacted: false,
      confidentiality_data_loss: false,
      cross_border_eu_states: 1,
      vendor_notification_sla_hours: 2.0,
    },
  },
];

export const IncidentTriageModal: React.FC<IncidentTriageModalProps> = ({ isOpen, onClose }) => {
  const [report, setReport] = useState<IncidentTriageReport | null>(null);
  const [selectedPreset, setSelectedPreset] = useState<string>("major_compliant");
  const [downtimeHours, setDowntimeHours] = useState<number>(4.5);
  const [clientsPct, setClientsPct] = useState<number>(12.5);
  const [vendorSlaHours, setVendorSlaHours] = useState<number>(2.0);
  const [activeTab, setActiveTab] = useState<"criteria" | "timeline">("criteria");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);
  const [isExportingXml, setIsExportingXml] = useState<boolean>(false);
  const [copiedClause, setCopiedClause] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadInitialTriage = async () => {
    try {
      setIsLoading(true);
      setErrorMsg(null);
      const data = await getLatestIncidentTriage();
      setReport(data);
    } catch {
      try {
        const fresh = await classifyIctIncident(INCIDENT_PRESETS[0].payload);
        setReport(fresh);
      } catch (err: unknown) {
        setErrorMsg((err as Error).message || "Failed to load incident triage");
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadInitialTriage();
    }
  }, [isOpen]);

  const handleClassify = async (overridePayload?: IncidentTriageRequest) => {
    const base = INCIDENT_PRESETS.find((p) => p.id === selectedPreset)?.payload || INCIDENT_PRESETS[0].payload;
    const payload: IncidentTriageRequest = overridePayload || {
      ...base,
      downtime_hours: downtimeHours,
      affected_clients_pct: clientsPct,
      vendor_notification_sla_hours: vendorSlaHours,
    };
    try {
      setIsLoading(true);
      setErrorMsg(null);
      const res = await classifyIctIncident(payload);
      setReport(res);
    } catch (err: unknown) {
      setErrorMsg((err as Error).message || "Incident classification failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectPreset = (presetId: string) => {
    const found = INCIDENT_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    setSelectedPreset(presetId);
    setDowntimeHours(found.payload.downtime_hours ?? 4.5);
    setClientsPct(found.payload.affected_clients_pct ?? 12.5);
    setVendorSlaHours(found.payload.vendor_notification_sla_hours ?? 2.0);
    handleClassify(found.payload);
  };

  const handleExportPdf = async () => {
    try {
      setIsExportingPdf(true);
      await downloadIncidentPdf();
    } catch (err: unknown) {
      alert((err as Error).message || "PDF Export failed");
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleExportXml = async () => {
    try {
      setIsExportingXml(true);
      await downloadIncidentXml();
    } catch (err: unknown) {
      alert((err as Error).message || "XML Export failed");
    } finally {
      setIsExportingXml(false);
    }
  };

  const handleCopyClause = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedClause(true);
    setTimeout(() => setCopiedClause(false), 2500);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative w-full max-w-5xl rounded-2xl border border-slate-700/80 bg-slate-900 shadow-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/80 px-6 py-4">
          <div className="flex items-center space-x-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/10 border border-orange-500/20 text-orange-400 font-bold text-xl">
              🚨
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-lg font-semibold text-white">
                  NIS-2 (§ 32 BSIG-E) & DORA Art. 19 Vorfalls-Meldewesen
                </h2>
                <span className="rounded-full bg-orange-500/10 px-2.5 py-0.5 text-xs font-medium text-orange-400 border border-orange-500/20">
                  VO (EU) 2024/1772 • 24h / 72h / 1M Fristen
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Quantitative Erheblichkeitsprüfung, BaFin/BSI Meldefristen-Triage & IKT-Vertrags-SLA-Kontrolle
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

        {/* Presets & Interactive Threshold Controls */}
        <div className="border-b border-slate-800 bg-slate-900/60 px-6 py-3 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {INCIDENT_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => handleSelectPreset(preset.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
                    selectedPreset === preset.id
                      ? "bg-orange-600/20 text-orange-300 border-orange-500/40"
                      : "bg-slate-800/70 text-slate-300 border-slate-700 hover:bg-slate-800"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={handleExportXml}
                disabled={isExportingXml || !report}
                className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 disabled:opacity-50 transition-colors"
              >
                {isExportingXml ? "XML..." : "⬇️ BaFin / BSI XML"}
              </button>
              <button
                onClick={handleExportPdf}
                disabled={isExportingPdf || !report}
                className="rounded-lg bg-orange-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-orange-500 disabled:opacity-50 transition-colors"
              >
                {isExportingPdf ? "PDF..." : "⬇️ DIN 5008 Meldung PDF"}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Ausfallzeit (Std.)</label>
              <input
                type="number"
                step="0.5"
                min="0"
                value={downtimeHours}
                onChange={(e) => setDowntimeHours(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Betroffene Kunden (%)</label>
              <input
                type="number"
                step="0.5"
                min="0"
                max="100"
                value={clientsPct}
                onChange={(e) => setClientsPct(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Anbieter Melde-SLA (Std.)</label>
              <input
                type="number"
                step="1"
                min="0"
                value={vendorSlaHours}
                onChange={(e) => setVendorSlaHours(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
              />
            </div>
            <button
              onClick={() => handleClassify()}
              disabled={isLoading}
              className="rounded-lg bg-slate-800 border border-orange-500/40 px-4 py-1.5 text-xs font-medium text-orange-300 hover:bg-orange-600/20 disabled:opacity-50 transition-colors"
            >
              {isLoading ? "Klassifiziere..." : "▶ Schwellenwert berechnen"}
            </button>
          </div>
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
              {report.contractual_sla_gap_warning && (
                <div className="rounded-xl border border-rose-500/50 bg-rose-500/15 p-4 text-xs text-rose-200 space-y-1">
                  <div className="font-bold text-rose-300 uppercase">
                    ⚠️ VERTRAGLICHER MELDEFRIST-KONFLIKT (DORA ART. 19 / § 32 BSIG-E)
                  </div>
                  <p>{report.contractual_sla_gap_warning}</p>
                </div>
              )}

              {/* 4 KPI Scorecard Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <div className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                    Klassifizierung
                  </div>
                  <div className="mt-2">
                    <span
                      className={`inline-block rounded-full px-2.5 py-1 text-xs font-bold border ${
                        report.severity === "MAJOR_CRITICAL"
                          ? "bg-rose-500/20 text-rose-300 border-rose-500/40"
                          : report.severity === "SIGNIFICANT_NIS2"
                          ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                          : "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                      }`}
                    >
                      {report.severity}
                    </span>
                  </div>
                  <div className="mt-2 text-[11px] text-slate-400">
                    {report.is_major_ict_incident ? "Meldepflichtig an BaFin & BSI" : "Keine Großvorfall-Meldung"}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <div className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                    Erheblichkeits-Score
                  </div>
                  <div className="mt-2 flex items-baseline space-x-2">
                    <span className="text-2xl font-bold text-orange-400">
                      {report.materiality_score.toFixed(1)}
                    </span>
                    <span className="text-xs text-slate-400">/ 100 Pkt</span>
                  </div>
                  <div className="mt-2 h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-orange-500 rounded-full"
                      style={{ width: `${report.materiality_score}%` }}
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <div className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                    Ausgelöste Kriterien
                  </div>
                  <div className="mt-2 text-2xl font-bold text-white">
                    {report.triggered_criteria_count} / {report.criteria_breakdown.length}
                  </div>
                  <div className="mt-2 text-[11px] text-slate-400">
                    Delegierte VO (EU) 2024/1772
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <div className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                    Vertrags-SLA Check
                  </div>
                  <div className="mt-2">
                    <span
                      className={`text-sm font-bold ${
                        report.contractual_sla_gap_warning ? "text-rose-400" : "text-emerald-400"
                      }`}
                    >
                      {report.contractual_sla_gap_warning ? "FRISTVERSTOSS" : "FRISTGERECHT"}
                    </span>
                  </div>
                  <div className="mt-2 text-[10px] font-mono text-slate-500 truncate">
                    SHA: {report.sha256_incident_seal.slice(0, 16)}...
                  </div>
                </div>
              </div>

              {/* Subtabs */}
              <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
                <button
                  onClick={() => setActiveTab("criteria")}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    activeTab === "criteria"
                      ? "bg-orange-600 text-white"
                      : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                  }`}
                >
                  📊 7 DORA-Erheblichkeitskriterien
                </button>
                <button
                  onClick={() => setActiveTab("timeline")}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    activeTab === "timeline"
                      ? "bg-orange-600 text-white"
                      : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                  }`}
                >
                  ⏱️ 24h / 72h / 1-Monat Meldeplan & SLA-Klausel
                </button>
              </div>

              {activeTab === "criteria" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {report.criteria_breakdown.map((crit) => (
                    <div
                      key={crit.criterion_id}
                      className={`rounded-xl border p-4 space-y-2 ${
                        crit.threshold_triggered
                          ? "border-rose-500/35 bg-rose-500/5"
                          : "border-slate-800 bg-slate-950/50"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-orange-400">
                          {crit.criterion_id}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold border ${
                            crit.threshold_triggered
                              ? "bg-rose-500/20 text-rose-300 border-rose-500/30"
                              : "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
                          }`}
                        >
                          {crit.threshold_triggered ? `AUSGELÖST (+${crit.weight_points} Pkt)` : "UNTER SCHWELLE"}
                        </span>
                      </div>
                      <h4 className="text-sm font-semibold text-white">{crit.criterion_name_de}</h4>
                      <div className="text-xs text-slate-300 font-medium">{crit.observed_value_de}</div>
                      <div className="text-[11px] text-slate-400">Schwelle: {crit.statutory_threshold_de}</div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === "timeline" && (
                <div className="space-y-5">
                  <div className="space-y-3">
                    {report.notification_timeline.map((step) => (
                      <div
                        key={step.stage}
                        className="rounded-xl border border-slate-800 bg-slate-950/50 p-4 space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-white">{step.stage_label_de}</span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${
                              step.vendor_contract_sla_compliant
                                ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
                                : "bg-rose-500/20 text-rose-300 border-rose-500/30"
                            }`}
                          >
                            {step.vendor_contract_sla_compliant ? "ANBIETER-SLA KONFORM" : "ANBIETER-SLA FRISTVERSTOSS"}
                          </span>
                        </div>
                        <div className="text-xs text-orange-300 font-mono">
                          Empfänger: {step.authority} • Frist: {new Date(step.deadline_utc).toLocaleString("de-DE")}
                        </div>
                        <p className="text-xs text-slate-300">{step.mandatory_payload_summary}</p>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-xl border border-orange-500/30 bg-orange-500/5 p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-orange-300">
                        Sanierungsklausel für IKT-Dienstleisterverträge (§ 16a DORA Art. 19 / § 32 BSIG-E)
                      </h4>
                      <button
                        onClick={() => handleCopyClause(report.recommended_sla_remediation_clause)}
                        className="rounded-lg bg-orange-600 px-3 py-1 text-xs font-medium text-white hover:bg-orange-500 transition-colors"
                      >
                        {copiedClause ? "✓ Kopiert!" : "📋 Klausel kopieren"}
                      </button>
                    </div>
                    <pre className="whitespace-pre-wrap font-sans text-xs text-slate-200 bg-slate-950/70 p-3 rounded-lg border border-slate-800 leading-relaxed">
                      {report.recommended_sla_remediation_clause}
                    </pre>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-orange-500 border-t-transparent" />
              <p className="mt-3 text-sm text-slate-400">Berechne DORA Art. 19 & NIS-2 Schwellenwerte...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

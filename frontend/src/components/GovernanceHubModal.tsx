"use client";

import React from "react";
import {
  Activity,
  ClipboardList,
  Coins,
  Cpu,
  Handshake,
  KeyRound,
  Network,
  Radio,
  Scale,
  Server,
  ShieldCheck,
  Siren,
  Swords,
  Target,
} from "lucide-react";

interface GovernanceToolCard {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  icon: React.ComponentType<{ className?: string }>;
  onOpen: () => void;
}

interface GovernanceHubModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenObservability: () => void;
  onOpenHardening: () => void;
  onOpenConflictMatrix: () => void;
  onOpenHorizonScanner: () => void;
  onOpenDoraRegister: () => void;
  onOpenNegotiationSim: () => void;
  onOpenRagasEval: () => void;
  onOpenContractHierarchy: () => void;
  onOpenEuAiAct: () => void;
  onOpenIncidentTriage: () => void;
  onOpenTlpt: () => void;
  onOpenCryptoGov: () => void;
  onOpenBsiC5: () => void;
  onOpenFinOpsSla: () => void;
}

export const GovernanceHubModal: React.FC<GovernanceHubModalProps> = ({
  isOpen,
  onClose,
  onOpenObservability,
  onOpenHardening,
  onOpenConflictMatrix,
  onOpenHorizonScanner,
  onOpenDoraRegister,
  onOpenNegotiationSim,
  onOpenRagasEval,
  onOpenContractHierarchy,
  onOpenEuAiAct,
  onOpenIncidentTriage,
  onOpenTlpt,
  onOpenCryptoGov,
  onOpenBsiC5,
  onOpenFinOpsSla,
}) => {
  if (!isOpen) return null;

  const launch = (fn: () => void) => {
    onClose();
    fn();
  };

  const groups: Array<{ heading: string; description: string; items: GovernanceToolCard[] }> = [
    {
      heading: "1. Contract Governance & DORA Compliance",
      description: "Vertragsprüfung, Normenkollisionen & DORA Art. 28–30 Register",
      items: [
        {
          id: "dora-register",
          title: "DORA Informationsregister",
          subtitle: "Art. 28(3) Register & Portfolio-Sanierung",
          badge: "DORA",
          icon: ClipboardList,
          onOpen: () => launch(onOpenDoraRegister),
        },
        {
          id: "hierarchy",
          title: "Vertragshierarchie-Graph",
          subtitle: "Einzelauftrag > SLA > AVV > AGB (BGB § 305b)",
          badge: "BGB",
          icon: Network,
          onOpen: () => launch(onOpenContractHierarchy),
        },
        {
          id: "collision",
          title: "Normenkollisions-Matrix",
          subtitle: "DORA vs. CLOUD Act vs. DSGVO Art. 48",
          badge: "Recht",
          icon: Scale,
          onOpen: () => launch(onOpenConflictMatrix),
        },
        {
          id: "horizon",
          title: "RegTech Horizon-Monitor",
          subtitle: "BaFin RS 10/2026 & DORA RTS Vertragsdrift",
          badge: "Drift",
          icon: Radio,
          onOpen: () => launch(onOpenHorizonScanner),
        },
        {
          id: "negotiation",
          title: "KI-Verhandlungs-Simulator",
          subtitle: "Gegenpartei-Stresstest & Kompromissklausel",
          badge: "Sim",
          icon: Handshake,
          onOpen: () => launch(onOpenNegotiationSim),
        },
      ],
    },
    {
      heading: "2. AI Act, Sovereignty & Cyber Incident Ops",
      description: "KI-Konformität, NIS-2 Meldewesen, TIBER-DE & Kryptografie",
      items: [
        {
          id: "eu-ai-act",
          title: "EU AI Act & MaRisk AT 7.2",
          subtitle: "Anhang III Prüfung, Art. 27 FRIA & Art. 47 CE",
          badge: "AI Act",
          icon: Cpu,
          onOpen: () => launch(onOpenEuAiAct),
        },
        {
          id: "incident",
          title: "NIS-2 & DORA Art. 19 Meldewesen",
          subtitle: "Schwellenwert-Rechner & 24h/72h Fristen",
          badge: "NIS-2",
          icon: Siren,
          onOpen: () => launch(onOpenIncidentTriage),
        },
        {
          id: "tlpt",
          title: "DORA Art. 26 TLPT / TIBER-DE",
          subtitle: "Red-Teaming-Turnus & Pooled TLPT Prüfung",
          badge: "TLPT",
          icon: Swords,
          onOpen: () => launch(onOpenTlpt),
        },
        {
          id: "crypto",
          title: "HSM BYOK/HYOK & Schrems TIA",
          subtitle: "BSI TR-02102-1 & PQC Schlüsselkontrolle",
          badge: "HSM",
          icon: KeyRound,
          onOpen: () => launch(onOpenCryptoGov),
        },
        {
          id: "bsi-c5",
          title: "BSI C5 Typ II & Gaia-X Cloud",
          subtitle: "6 C5-Domänen & Souveräne Hosting-Freigabe",
          badge: "BSI C5",
          icon: Server,
          onOpen: () => launch(onOpenBsiC5),
        },
      ],
    },
    {
      heading: "3. AI Engineering, Telemetry & FinOps",
      description: "RAG-Qualitätssicherung, System-Metriken & Kostentransparenz",
      items: [
        {
          id: "ragas",
          title: "Ragas & TruLens Evaluation",
          subtitle: "Faithfulness > 90% & Halluzinationsfreiheit",
          badge: "Eval",
          icon: Target,
          onOpen: () => launch(onOpenRagasEval),
        },
        {
          id: "otel",
          title: "Prometheus & OpenTelemetry",
          subtitle: "W3C Trace-Context & Latenz-Metriken",
          badge: "OTel",
          icon: Activity,
          onOpen: () => launch(onOpenObservability),
        },
        {
          id: "benchmark",
          title: "100k-Token Hardening Benchmark",
          subtitle: "Multi-Tenant RLS & Lasttest-Zertifikat",
          badge: "100k",
          icon: ShieldCheck,
          onOpen: () => launch(onOpenHardening),
        },
        {
          id: "finops",
          title: "Sovereign FinOps & SLA Credits",
          subtitle: "Cache-Ersparnis & BGB § 339 Gutschriften",
          badge: "FinOps",
          icon: Coins,
          onOpen: () => launch(onOpenFinOpsSla),
        },
      ],
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative w-full max-w-5xl rounded-2xl border border-slate-700/80 bg-slate-900 shadow-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/90 px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-white">
              RegTech Governance & AI Engineering Hub
            </h2>
            <p className="text-xs text-slate-400">
              Alle spezialisierten Prüfer & Telemetrie-Werkzeuge geordnet nach Kernbereich (oder via ⌘K Suche)
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Core Architecture Summary Banner */}
        <div className="mx-6 mt-5 rounded-xl border border-emerald-500/25 bg-emerald-500/5 px-4 py-3 text-xs text-slate-300 flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-bold text-emerald-400">Kern-Pipeline: </span>
            PDF Bounding-Box Parser → Presidio DSGVO-Maskierung → pgvector + Cross-Encoder RAG → Gemini / Sovereign SSE Audit
          </div>
          <span className="font-mono text-[11px] text-slate-400">Tipp: ⌘K für Direktzugriff</span>
        </div>

        {/* Categorized Grid */}
        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
          {groups.map((group) => (
            <div key={group.heading} className="space-y-3">
              <div>
                <h3 className="text-sm font-semibold text-white">{group.heading}</h3>
                <p className="text-xs text-slate-400">{group.description}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={item.onOpen}
                      className="text-left rounded-xl border border-slate-800 bg-slate-950/60 hover:bg-slate-800/80 hover:border-slate-600 p-3.5 transition-all cursor-pointer group"
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                          <Icon className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
                          <span className="text-sm font-semibold text-white">{item.title}</span>
                        </div>
                        <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono text-slate-300 border border-slate-700">
                          {item.badge}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed">{item.subtitle}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

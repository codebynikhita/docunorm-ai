"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Activity,
  Search,
  Command,
  FileText,
  Shield,
  ShieldCheck,
  Network,
  FileSpreadsheet,
  Bot,
  Award,
  Languages,
  ArrowRight,
  Sparkles,
  ExternalLink,
  Table as TableIcon,
  Scale,
  Radio,
  ClipboardList,
  Handshake,
  Target,
  Cpu,
  Siren,
  Swords,
  KeyRound,
  Server,
  Coins,
  Flame,
  Landmark,
  Layers,
  X,
} from "lucide-react";
import { Language } from "@/lib/i18n";

interface CommandItem {
  id: string;
  title_de: string;
  title_en: string;
  category: "navigation" | "regulatory" | "document";
  icon: React.ComponentType<{ className?: string }>;
  shortcut?: string;
  action: () => void;
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  onToggleLang: () => void;
  onOpenWorkbench: () => void;
  onOpenAuditor: () => void;
  onOpenDoraExit: () => void;
  onOpenDoraSubcontractor: () => void;
  onOpenAuditRights: () => void;
  onOpenRemediation?: () => void;
  onOpenTableInspector?: () => void;
  onOpenLkSGAudit?: () => void;
  onOpenNegotiationBattlecard?: () => void;
  onOpenPortfolioCockpit?: () => void;
  onOpenZugferd: () => void;
  onOpenZugferdBatch?: () => void;
  onOpenCertificate: () => void;
  onOpenObservability?: () => void;
  onOpenHardening?: () => void;
  onOpenConflictMatrix?: () => void;
  onOpenHorizonScanner?: () => void;
  onOpenDoraRegister?: () => void;
  onOpenNegotiationSim?: () => void;
  onOpenRagasEval?: () => void;
  onOpenContractHierarchy?: () => void;
  onOpenEuAiAct?: () => void;
  onOpenIncidentTriage?: () => void;
  onOpenTlpt?: () => void;
  onOpenCryptoGov?: () => void;
  onOpenBsiC5?: () => void;
  onOpenFinOpsSla?: () => void;
  availableDocuments?: any[];
  onSelectDocument?: (doc: any) => void;
}

export function CommandPalette({
  isOpen,
  onClose,
  lang,
  onToggleLang,
  onOpenWorkbench,
  onOpenAuditor,
  onOpenDoraExit,
  onOpenDoraSubcontractor,
  onOpenAuditRights,
  onOpenRemediation,
  onOpenTableInspector,
  onOpenLkSGAudit,
  onOpenNegotiationBattlecard,
  onOpenPortfolioCockpit,
  onOpenZugferd,
  onOpenZugferdBatch,
  onOpenCertificate,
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
  availableDocuments = [],
  onSelectDocument,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const isDe = lang === "DE";

  // Focus input whenever opened
  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Base Commands
  const baseCommands: CommandItem[] = [
    {
      id: "nav-auditor",
      title_de: "KI-Auditor Studio öffnen (Gemini 2.0 Flash)",
      title_en: "Open AI Compliance Auditor Studio (Gemini 2.0)",
      category: "navigation",
      icon: Bot,
      shortcut: "G A",
      action: () => {
        onOpenAuditor();
        onClose();
      },
    },
    {
      id: "nav-workbench",
      title_de: "PDF-Prüfbank (Split Dual-Workbench)",
      title_en: "PDF Workbench (Dual-Screen Dossier)",
      category: "navigation",
      icon: FileText,
      shortcut: "G W",
      action: () => {
        onOpenWorkbench();
        onClose();
      },
    },
    ...(onOpenObservability
      ? [
          {
            id: "sys-observability",
            title_de: "Prometheus & OpenTelemetry Aufsichts-Telemetrie & Traces",
            title_en: "Prometheus & OpenTelemetry Regulatory Observability & Traces",
            category: "regulatory" as const,
            icon: Activity,
            shortcut: "O T",
            action: () => {
              onOpenObservability();
              onClose();
            },
          },
        ]
      : []),
    ...(onOpenHardening
      ? [
          {
            id: "sys-hardening",
            title_de: "Week 5 Capstone: Enterprise-Härtungsbenchmark (100k Tokens)",
            title_en: "Week 5 Capstone: Enterprise Hardening Benchmark (100k Tokens)",
            category: "regulatory" as const,
            icon: ShieldCheck,
            shortcut: "W 5",
            action: () => {
              onOpenHardening();
              onClose();
            },
          },
        ]
      : []),
    ...(onOpenConflictMatrix
      ? [
          {
            id: "reg-conflict-matrix",
            title_de: "Aufsichtsrechtliche Normenkollisionsprüfung & Rechtsgutachten",
            title_en: "Cross-Regulatory Conflict & Incompatibility Matrix",
            category: "regulatory" as const,
            icon: Scale,
            shortcut: "K P",
            action: () => {
              onOpenConflictMatrix();
              onClose();
            },
          },
        ]
      : []),
    ...(onOpenHorizonScanner
      ? [
          {
            id: "reg-horizon-scanner",
            title_de: "RegTech Horizon-Scanner & Vertragsdrift-Auditor (2026/2027)",
            title_en: "RegTech Horizon Scanner & Contract Drift Auditor (2026/2027)",
            category: "regulatory" as const,
            icon: Radio,
            shortcut: "R H",
            action: () => {
              onOpenHorizonScanner();
              onClose();
            },
          },
        ]
      : []),
    ...(onOpenDoraRegister
      ? [
          {
            id: "reg-dora-register",
            title_de: "DORA Art. 28(3) Informationsregister & Portfolio-Massensanierung",
            title_en: "DORA Art. 28(3) Register of Information & Portfolio Batch Remediation",
            category: "regulatory" as const,
            icon: ClipboardList,
            shortcut: "D R",
            action: () => {
              onOpenDoraRegister();
              onClose();
            },
          },
        ]
      : []),
    ...(onOpenNegotiationSim
      ? [
          {
            id: "reg-negotiation-sim",
            title_de: "KI-Verhandlungs-Simulator & Gegenpartei-Stresstest (DORA / BaFin)",
            title_en: "AI Negotiation Simulator & Counter-Party Stresstest (DORA / BaFin)",
            category: "regulatory" as const,
            icon: Handshake,
            shortcut: "V S",
            action: () => {
              onOpenNegotiationSim();
              onClose();
            },
          },
        ]
      : []),
    ...(onOpenRagasEval
      ? [
          {
            id: "reg-ragas-eval",
            title_de: "Ragas & TruLens RAG-Triad Evaluation (Faktentreue > 90%)",
            title_en: "Ragas & TruLens RAG-Triad Evaluation (Faithfulness > 90%)",
            category: "regulatory" as const,
            icon: Target,
            shortcut: "R E",
            action: () => {
              onOpenRagasEval();
              onClose();
            },
          },
        ]
      : []),
    ...(onOpenContractHierarchy
      ? [
          {
            id: "reg-contract-hierarchy",
            title_de: "Vertragshierarchie & BGB § 305b Kollisions-Graph (Einzelauftrag > AGB)",
            title_en: "Contract Hierarchy & BGB § 305b Precedence Graph (Order Form > T&C)",
            category: "regulatory" as const,
            icon: Network,
            shortcut: "V H",
            action: () => {
              onOpenContractHierarchy();
              onClose();
            },
          },
        ]
      : []),
    ...(onOpenEuAiAct
      ? [
          {
            id: "reg-eu-ai-act",
            title_de: "EU AI Act (VO 2024/1689) & BaFin MaRisk AT 7.2 Konformitätsprüfung",
            title_en: "EU AI Act (Reg 2024/1689) & BaFin MaRisk AT 7.2 Conformity Auditor",
            category: "regulatory" as const,
            icon: Cpu,
            shortcut: "A I",
            action: () => {
              onOpenEuAiAct();
              onClose();
            },
          },
        ]
      : []),
    ...(onOpenIncidentTriage
      ? [
          {
            id: "reg-incident-triage",
            title_de: "NIS-2 (§ 32 BSIG-E) & DORA Art. 19 Vorfalls-Meldewesen (24h/72h)",
            title_en: "NIS-2 & DORA Art. 19 Major ICT Incident Triage & 24h/72h Reporting",
            category: "regulatory" as const,
            icon: Siren,
            shortcut: "I T",
            action: () => {
              onOpenIncidentTriage();
              onClose();
            },
          },
        ]
      : []),
    ...(onOpenTlpt
      ? [
          {
            id: "reg-tlpt",
            title_de: "DORA Art. 26 TLPT & TIBER-DE Red-Team Readiness Auditor",
            title_en: "DORA Art. 26 TLPT & TIBER-DE Red-Team Compliance Auditor",
            category: "regulatory" as const,
            icon: Swords,
            shortcut: "T L",
            action: () => {
              onOpenTlpt();
              onClose();
            },
          },
        ]
      : []),
    ...(onOpenCryptoGov
      ? [
          {
            id: "reg-crypto-gov",
            title_de: "BSI TR-02102-1 Krypto-Governance & EU-HSM Schrems TIA",
            title_en: "BSI TR-02102-1 Crypto Governance & Schrems TIA Auditor",
            category: "regulatory" as const,
            icon: KeyRound,
            shortcut: "H K",
            action: () => {
              onOpenCryptoGov();
              onClose();
            },
          },
        ]
      : []),
    ...(onOpenBsiC5
      ? [
          {
            id: "reg-bsi-c5",
            title_de: "BSI C5:2020 Typ II & Gaia-X Souveränitäts-Auditor",
            title_en: "BSI C5:2020 Type II & Gaia-X Cloud Sovereignty Auditor",
            category: "regulatory" as const,
            icon: Server,
            shortcut: "C 5",
            action: () => {
              onOpenBsiC5();
              onClose();
            },
          },
        ]
      : []),
    ...(onOpenFinOpsSla
      ? [
          {
            id: "reg-finops-sla",
            title_de: "Sovereign FinOps & BGB § 339 SLA-Gutschrift Abrechnung",
            title_en: "Sovereign AI FinOps & SLA Credit Settlement Engine",
            category: "regulatory" as const,
            icon: Coins,
            shortcut: "F O",
            action: () => {
              onOpenFinOpsSla();
              onClose();
            },
          },
        ]
      : []),
    {
      id: "reg-dora-exit",
      title_de: "DORA Art. 30(2) Exit-Strategie & Fristen Inspektor",
      title_en: "DORA Art. 30(2) Exit Strategy & Notice Inspector",
      category: "regulatory",
      icon: Shield,
      shortcut: "D E",
      action: () => {
        onOpenDoraExit();
        onClose();
      },
    },
    {
      id: "reg-dora-subcontractor",
      title_de: "DORA Art. 30(3) Sub-Outsourcing & Kaskaden-Risiko",
      title_en: "DORA Art. 30(3) 4th-Party Cascading Risk Graph",
      category: "regulatory",
      icon: Network,
      shortcut: "D S",
      action: () => {
        onOpenDoraSubcontractor();
        onClose();
      },
    },
    {
      id: "reg-dora-audit-rights",
      title_de: "KWG § 25b & DORA Art. 30(3)(e) Aufsichtliche Prüfrechte & DIN 5008 Brief",
      title_en: "KWG § 25b & DORA Art. 30(3)(e) Supervisory Audit Rights & DIN 5008 Letter",
      category: "regulatory",
      icon: ShieldCheck,
      shortcut: "D A",
      action: () => {
        onOpenAuditRights();
        onClose();
      },
    },
    {
      id: "reg-remediation",
      title_de: "BGB § 311 Vertragsnachbesserung & Redline-Diff (Musterklauseln)",
      title_en: "BGB § 311 Contract Amendment & Redline Diff (Standard Clauses)",
      category: "regulatory",
      icon: Sparkles,
      shortcut: "B R",
      action: () => {
        if (onOpenRemediation) onOpenRemediation();
        onClose();
      },
    },
    {
      id: "reg-table-inspector",
      title_de: "SLA-Tabellen & Pönalen-Inspektor (DORA Art. 30)",
      title_en: "SLA Table & Penalty Matrix Inspector (DORA Art. 30)",
      category: "regulatory",
      icon: TableIcon,
      shortcut: "S T",
      action: () => {
        if (onOpenTableInspector) onOpenTableInspector();
        onClose();
      },
    },
    {
      id: "reg-lksg-audit",
      title_de: "LkSG Lieferketten-Sorgfaltspflichten & BAFA-Prüfung",
      title_en: "LkSG Supply Chain Due Diligence & BAFA Audit",
      category: "regulatory",
      icon: Scale,
      shortcut: "L S",
      action: () => {
        if (onOpenLkSGAudit) onOpenLkSGAudit();
        onClose();
      },
    },
    {
      id: "reg-negotiation-battlecard",
      title_de: "Aufsichtsrechtliche Verhandlungs-Battlecard & Schrems II TIA",
      title_en: "Procurement Negotiation Battlecard & Schrems II TIA",
      category: "regulatory",
      icon: Flame,
      shortcut: "N B",
      action: () => {
        if (onOpenNegotiationBattlecard) onOpenNegotiationBattlecard();
        onClose();
      },
    },
    {
      id: "reg-portfolio-cockpit",
      title_de: "BAFA-Jahresbericht & Lieferanten-Portfolio Cockpit (§ 10 LkSG)",
      title_en: "Annual BAFA Report & Supply Chain Portfolio Cockpit (§ 10 LkSG)",
      category: "regulatory",
      icon: Landmark,
      shortcut: "B P",
      action: () => {
        if (onOpenPortfolioCockpit) onOpenPortfolioCockpit();
        onClose();
      },
    },
    {
      id: "reg-zugferd",
      title_de: "ZUGFeRD 2.3 XML / Factur-X Rechnungsprüfer 2025",
      title_en: "ZUGFeRD 2.3 XML / Factur-X E-Invoice Inspector",
      category: "regulatory",
      icon: FileSpreadsheet,
      shortcut: "Z U",
      action: () => {
        onOpenZugferd();
        onClose();
      },
    },
    {
      id: "reg-zugferd-batch",
      title_de: "ZUGFeRD Stapelverarbeitung & DATEV / SAP ERP Export",
      title_en: "ZUGFeRD Batch Ingestion & DATEV / SAP ERP Bridge",
      category: "regulatory",
      icon: Layers,
      shortcut: "Z B",
      action: () => {
        if (onOpenZugferdBatch) {
          onOpenZugferdBatch();
        } else {
          onOpenZugferd();
        }
        onClose();
      },
    },
    {
      id: "reg-certificate",
      title_de: "Revisionssicheres DIN A4 Audit-Zertifikat drucken",
      title_en: "Print Certified DIN A4 Compliance Certificate",
      category: "regulatory",
      icon: Award,
      shortcut: "⌘ P",
      action: () => {
        onOpenCertificate();
        onClose();
      },
    },
    {
      id: "nav-lang",
      title_de: "Sprache umschalten (Deutsch ↔ English)",
      title_en: "Switch Language (English ↔ Deutsch)",
      category: "navigation",
      icon: Languages,
      shortcut: "⌘ L",
      action: () => {
        onToggleLang();
        onClose();
      },
    },
  ];

  // Document commands
  const documentCommands: CommandItem[] = availableDocuments.map((doc) => ({
    id: `doc-${doc.id}`,
    title_de: `Vertrag: ${doc.title || doc.filename || "Dokument"}`,
    title_en: `Contract: ${doc.title || doc.filename || "Document"}`,
    category: "document",
    icon: FileText,
    action: () => {
      if (onSelectDocument) onSelectDocument(doc);
      onOpenWorkbench();
      onClose();
    },
  }));

  const allItems = [...baseCommands, ...documentCommands];

  // Filter items
  const filteredItems = allItems.filter((item) => {
    const title = isDe ? item.title_de : item.title_en;
    return title.toLowerCase().includes(query.toLowerCase());
  });

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % (filteredItems.length || 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filteredItems.length) % (filteredItems.length || 1));
    } else if (e.key === "Enter" && filteredItems[selectedIndex]) {
      e.preventDefault();
      filteredItems[selectedIndex].action();
    } else if (e.key === "Escape") {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-150">
      <div
        className="w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden ring-1 ring-black/10"
        onKeyDown={handleKeyDown}
      >
        {/* Input Bar (Silicon Valley Raycast/Linear Style) */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder={
              isDe
                ? "Befehl, Modul oder Vertrag suchen... (z. B. 'DORA', 'ZUGFeRD', 'Auditor')"
                : "Type a command, module, or contract... (e.g. 'DORA', 'ZUGFeRD', 'Auditor')"
            }
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none font-sans"
          />
          <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400 bg-slate-200 dark:bg-slate-800 px-2 py-0.5 rounded">
            <span>ESC</span>
          </div>
        </div>

        {/* Results List */}
        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          {filteredItems.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              {isDe ? "Keine passenden Befehle gefunden." : "No matching commands found."}
            </div>
          ) : (
            filteredItems.map((item, index) => {
              const Icon = item.icon;
              const isSelected = index === selectedIndex;
              return (
                <button
                  key={item.id}
                  onClick={item.action}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-xs transition-all ${
                    isSelected
                      ? "bg-purple-600 text-white shadow-sm"
                      : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60"
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isSelected ? "text-white" : "text-purple-500"
                      }`}
                    />
                    <span className="font-medium truncate">
                      {isDe ? item.title_de : item.title_en}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-[10px] font-mono shrink-0">
                    {item.shortcut && (
                      <span
                        className={`px-1.5 py-0.5 rounded ${
                          isSelected
                            ? "bg-purple-700 text-purple-100"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-400"
                        }`}
                      >
                        {item.shortcut}
                      </span>
                    )}
                    <ArrowRight
                      className={`w-3.5 h-3.5 transition-transform ${
                        isSelected ? "translate-x-0.5 text-white" : "opacity-0"
                      }`}
                    />
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Footer Shortcut Bar */}
        <div className="flex items-center justify-between px-4 py-2 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-[10px] font-mono text-slate-400">
          <div className="flex items-center gap-3">
            <span>↑↓ {isDe ? "Navigieren" : "Navigate"}</span>
            <span>↵ {isDe ? "Auswählen" : "Select"}</span>
          </div>
          <span className="flex items-center gap-1 text-purple-600 dark:text-purple-400 font-bold">
            <Sparkles className="w-3 h-3" />
            DocuNorm Silicon Valley Spotlight
          </span>
        </div>
      </div>
    </div>
  );
}

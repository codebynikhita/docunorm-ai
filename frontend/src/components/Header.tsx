import React from "react";
import {
  Activity,
  FileSpreadsheet,
  Lock,
  Building2,
  LayoutGrid,
  Columns3,
  Maximize2,
  Award,
  Bot,
  User,
  LogOut,
  Globe,
  PanelLeftClose,
  PanelLeft,
  Search,
  Zap,
  Sun,
  Terminal,
  ShieldCheck,
  Scale,
  Radio,
  ClipboardList,
  Handshake,
  Target,
  Network,
  Cpu,
  Siren,
  Swords,
  KeyRound,
  Server,
  Coins,
} from "lucide-react";
import { Language, translations } from "@/lib/i18n";
import { UserProfile } from "@/lib/api";
import { DocuNormLogo } from "@/components/DocuNormLogo";

export type Theme = "cyber" | "bauhaus" | "terminal";
export type LayoutMode = "workbench" | "auditor" | "executive" | "focus" | "portal" | "login";

interface HeaderProps {
  lang: Language;
  onToggleLang: (newLang: Language) => void;
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
  layoutMode: LayoutMode;
  onLayoutChange: (mode: LayoutMode) => void;
  onOpenCertificate?: () => void;
  onOpenZugferd?: () => void;
  user?: UserProfile | null;
  onOpenAuth?: () => void;
  onLogout?: () => void;
  isSidebarCollapsed?: boolean;
  onToggleSidebar?: () => void;
  onOpenCommandPalette?: () => void;
  onOpenTenantSelector?: () => void;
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
  activeTenantName?: string;
}

export function Header({
  lang,
  onToggleLang,
  theme,
  onThemeChange,
  layoutMode,
  onLayoutChange,
  onOpenCertificate,
  onOpenZugferd,
  user,
  onOpenAuth,
  onLogout,
  isSidebarCollapsed = false,
  onToggleSidebar,
  onOpenCommandPalette,
  onOpenTenantSelector,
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
  activeTenantName,
}: HeaderProps) {
  const t = translations[lang];

  return (
    <header className="h-14 border-b border-[var(--surface-border)] bg-[var(--surface-dark)]/95 backdrop-blur-md px-4 flex items-center justify-between sticky top-0 z-50 select-none">
      {/* 1. Left: Brand Identity & Sidebar Collapse Toggle */}
      <div className="flex items-center gap-2">
        {onToggleSidebar && layoutMode !== "portal" && layoutMode !== "login" && (
          <button
            onClick={onToggleSidebar}
            title={
              isSidebarCollapsed
                ? lang === "DE"
                  ? "Sidebar einblenden"
                  : "Expand Sidebar"
                : lang === "DE"
                ? "Sidebar einklappen"
                : "Collapse Sidebar"
            }
            className="w-8 h-8 rounded-lg bg-[var(--surface-card)] hover:bg-[var(--surface-border)] border border-[var(--surface-border)] flex items-center justify-center text-[var(--foreground)] opacity-70 hover:opacity-100 transition-all cursor-pointer mr-1"
          >
            {isSidebarCollapsed ? (
              <PanelLeft className="w-4 h-4 text-[var(--accent-tangerine)]" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        )}

        <button
          onClick={() => onLayoutChange("portal")}
          className="flex items-center text-left cursor-pointer group"
          title="Return to Public Portal"
        >
          <DocuNormLogo size="sm" showSubtitle={true} />
        </button>
      </div>

      {/* 2. Middle: Navigation & Layout Switcher */}
      <div className="flex items-center gap-1 bg-[var(--surface-card)] border border-[var(--surface-border)] rounded-lg p-1 font-mono text-[11px] shadow-sm shrink min-w-0">
        <button
          onClick={() => onLayoutChange("portal")}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded transition-all font-bold cursor-pointer ${
            layoutMode === "portal"
              ? "bg-[var(--accent-tangerine)] text-[var(--accent-contrast)] shadow-sm"
              : "text-[var(--foreground)] opacity-70 hover:opacity-100"
          }`}
          title="Public Portal & Institutional Overview"
        >
          <Building2 className="w-3.5 h-3.5 stroke-[2.5]" />
          <span className="hidden 2xl:inline">{lang === "DE" ? "Übersicht" : "Overview"}</span>
        </button>

        <button
          onClick={() => {
            if (!user) {
              onLayoutChange("login");
            } else {
              onLayoutChange("workbench");
            }
          }}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded transition-all font-bold cursor-pointer ${
            layoutMode === "workbench"
              ? "bg-[var(--accent-tangerine)] text-[var(--accent-contrast)] shadow-sm"
              : "text-[var(--foreground)] opacity-70 hover:opacity-100"
          }`}
          title={user ? "Split Dual-View: Original PDF + English Translation Dossier" : "Sign In required to open Dual-Workbench"}
        >
          <Columns3 className="w-3.5 h-3.5 stroke-[2.5]" />
          <span className="hidden 2xl:inline">{t.nav_workbench}</span>
          {!user && <Lock className="w-2.5 h-2.5 opacity-50 ml-0.5" />}
        </button>

        {/* Dedicated Standalone KI-Auditor Studio */}
        <button
          onClick={() => {
            if (!user) {
              onLayoutChange("login");
            } else {
              onLayoutChange("auditor");
            }
          }}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded transition-all font-bold cursor-pointer ${
            layoutMode === "auditor"
              ? "bg-[var(--accent-tangerine)] text-[var(--accent-contrast)] shadow-sm"
              : "text-[var(--foreground)] opacity-70 hover:opacity-100"
          }`}
          title={user ? "Standalone AI Compliance Auditor (Harvey / ChatGPT Studio)" : "Sign In required to open AI Auditor Studio"}
        >
          <Bot className="w-3.5 h-3.5 stroke-[2.5] text-[var(--accent-tangerine)]" />
          <span className="hidden 2xl:inline">{t.nav_auditor}</span>
          {!user && <Lock className="w-2.5 h-2.5 opacity-50 ml-0.5" />}
        </button>

        <button
          onClick={() => {
            if (!user) {
              onLayoutChange("login");
            } else {
              onLayoutChange("executive");
            }
          }}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded transition-all font-bold cursor-pointer ${
            layoutMode === "executive"
              ? "bg-[var(--accent-tangerine)] text-[var(--accent-contrast)] shadow-sm"
              : "text-[var(--foreground)] opacity-70 hover:opacity-100"
          }`}
          title={user ? "Executive Compliance Cockpit & Metrics" : "Sign In required to open Executive Cockpit"}
        >
          <LayoutGrid className="w-3.5 h-3.5 stroke-[2.5]" />
          <span className="hidden 2xl:inline">{t.nav_cockpit}</span>
          {!user && <Lock className="w-2.5 h-2.5 opacity-50 ml-0.5" />}
        </button>

        {/* Silicon Valley Command Palette (⌘K) Trigger */}
        {onOpenCommandPalette && (
          <button
            onClick={onOpenCommandPalette}
            className="flex items-center gap-1.5 px-2 py-1 rounded bg-[var(--surface-dark)] hover:bg-[var(--surface-border)] text-slate-400 hover:text-white transition-all font-mono text-[11px] border border-[var(--surface-border)] cursor-pointer shadow-sm ml-1"
            title="Spotlight Search & Quick Actions (⌘K / Ctrl+K)"
          >
            <Search className="w-3 h-3 text-purple-400" />
            <span className="hidden 2xl:inline">{lang === "DE" ? "Suche" : "Search"}</span>
            <kbd className="text-[10px] bg-slate-800 text-slate-300 px-1 py-0.2 rounded border border-slate-700">⌘K</kbd>
          </button>
        )}
      </div>

      {/* 3. Right: Sovereign Telemetry Status, User Profile, Certificate Export, Theme & Language */}
      <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 justify-end">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar min-w-0 py-1">
        {/* Day 30: Enterprise Multi-Tenant Partition Selector Trigger */}
        {onOpenTenantSelector && (
          <button
            onClick={onOpenTenantSelector}
            className="flex items-center gap-1.5 px-2 sm:px-2.5 py-1 rounded-full bg-[var(--surface-card)] border border-amber-500/30 hover:border-amber-500/70 text-amber-500 text-[10px] font-mono cursor-pointer transition-all shadow-sm font-bold shrink-0"
            title="Mandanten-Isolation & RLS Partitioning (GDPR Art. 32 / BaFin KWG § 25b)"
          >
            <Building2 className="w-3 h-3 text-amber-500" />
            <span className="hidden xl:inline">{activeTenantName || "Mandant: Siemens AG"}</span>
            <span className="xl:hidden">Mandant</span>
          </button>
        )}

        {/* Day 34: Prometheus & OpenTelemetry Regulatory Observability Trigger */}
        {onOpenObservability && (
          <button
            onClick={onOpenObservability}
            className="flex items-center gap-1.5 px-2 sm:px-2.5 py-1 rounded-full bg-[var(--surface-card)] border border-purple-500/30 hover:border-purple-500/70 text-purple-400 text-[10px] font-mono cursor-pointer transition-all shadow-sm font-bold shrink-0"
            title="Prometheus Metrics & OpenTelemetry Distributed Tracing (DORA RTS / EU AI Act Art. 12)"
          >
            <Activity className="w-3 h-3 text-purple-400 animate-pulse" />
            <span className="hidden xl:inline">Prometheus & OTel</span>
            <span className="xl:hidden">OTel</span>
          </button>
        )}

        {/* Day 35: Week 5 Capstone Hardening Benchmark Trigger */}
        {onOpenHardening && (
          <button
            onClick={onOpenHardening}
            className="flex items-center gap-1.5 px-2 sm:px-2.5 py-1 rounded-full bg-[var(--surface-card)] border border-emerald-500/30 hover:border-emerald-500/70 text-emerald-400 text-[10px] font-mono cursor-pointer transition-all shadow-sm font-bold shrink-0"
            title="Week 5 Capstone: 100k-Token Stress Test & Enterprise Hardening Benchmark"
          >
            <ShieldCheck className="w-3 h-3 text-emerald-400" />
            <span className="hidden xl:inline">100k Benchmark</span>
            <span className="xl:hidden">100k</span>
          </button>
        )}

        {/* Day 38: Cross-Regulatory Conflict & Incompatibility Matrix Trigger */}
        {onOpenConflictMatrix && (
          <button
            onClick={onOpenConflictMatrix}
            className="flex items-center gap-1.5 px-2 sm:px-2.5 py-1 rounded-full bg-[var(--surface-card)] border border-rose-500/30 hover:border-rose-500/70 text-rose-400 text-[10px] font-mono cursor-pointer transition-all shadow-sm font-bold shrink-0"
            title="Normenkollisionsprüfung & Rechtsgutachten (DORA vs. CLOUD Act vs. DSGVO)"
          >
            <Scale className="w-3 h-3 text-rose-400" />
            <span className="hidden xl:inline">Kollisionsprüfung</span>
            <span className="xl:hidden">Kollision</span>
          </button>
        )}

        {/* Day 39: RegTech Horizon Scanner & Contract Drift Auditor Trigger */}
        {onOpenHorizonScanner && (
          <button
            onClick={onOpenHorizonScanner}
            className="flex items-center gap-1.5 px-2 sm:px-2.5 py-1 rounded-full bg-[var(--surface-card)] border border-cyan-500/30 hover:border-cyan-500/70 text-cyan-400 text-[10px] font-mono cursor-pointer transition-all shadow-sm font-bold shrink-0"
            title="RegTech Horizon-Scanner & Vertragsdrift (DORA RTS 2026, BaFin RS 10/2026, EU AI Act)"
          >
            <Radio className="w-3 h-3 text-cyan-400 animate-pulse" />
            <span className="hidden xl:inline">Horizon-Monitor</span>
            <span className="xl:hidden">Horizon</span>
          </button>
        )}

        {/* Day 40: DORA Art. 28(3) Register of Information & Portfolio Batch Remediation Trigger */}
        {onOpenDoraRegister && (
          <button
            onClick={onOpenDoraRegister}
            className="flex items-center gap-1.5 px-2 sm:px-2.5 py-1 rounded-full bg-[var(--surface-card)] border border-indigo-500/30 hover:border-indigo-500/70 text-indigo-400 text-[10px] font-mono cursor-pointer transition-all shadow-sm font-bold shrink-0"
            title="DORA Art. 28(3) Informationsregister & Portfolio-Massensanierung (ESA JC 2024 05 / BaFin)"
          >
            <ClipboardList className="w-3 h-3 text-indigo-400" />
            <span className="hidden xl:inline">DORA-Register</span>
            <span className="xl:hidden">Register</span>
          </button>
        )}

        {/* Day 41: Autonomous AI Contract Negotiation Simulator Trigger */}
        {onOpenNegotiationSim && (
          <button
            onClick={onOpenNegotiationSim}
            className="flex items-center gap-1.5 px-2 sm:px-2.5 py-1 rounded-full bg-[var(--surface-card)] border border-teal-500/30 hover:border-teal-500/70 text-teal-400 text-[10px] font-mono cursor-pointer transition-all shadow-sm font-bold shrink-0"
            title="KI-Verhandlungs-Simulator & Stresstest (DORA Art. 30, BaFin RS 10/2026, CLOUD Act)"
          >
            <Handshake className="w-3 h-3 text-teal-400" />
            <span className="hidden xl:inline">Verhandlungs-Simulator</span>
            <span className="xl:hidden">Simulator</span>
          </button>
        )}

        {/* Day 43: Autonomous Ragas & TruLens Evaluation Engine Trigger */}
        {onOpenRagasEval && (
          <button
            onClick={onOpenRagasEval}
            className="flex items-center gap-1.5 px-2 sm:px-2.5 py-1 rounded-full bg-[var(--surface-card)] border border-emerald-500/30 hover:border-emerald-500/70 text-emerald-400 text-[10px] font-mono cursor-pointer transition-all shadow-sm font-bold shrink-0"
            title="Ragas & TruLens RAG-Triad Evaluation (EU AI Act Art. 12, DORA Art. 30, Faithfulness > 90%)"
          >
            <Target className="w-3 h-3 text-emerald-400" />
            <span className="hidden xl:inline">Ragas-Eval</span>
            <span className="xl:hidden">Eval</span>
          </button>
        )}

        {/* Day 44: Contract Hierarchy & Statutory Precedence Graph Trigger */}
        {onOpenContractHierarchy && (
          <button
            onClick={onOpenContractHierarchy}
            className="flex items-center gap-1.5 px-2 sm:px-2.5 py-1 rounded-full bg-[var(--surface-card)] border border-blue-500/30 hover:border-blue-500/70 text-blue-400 text-[10px] font-mono cursor-pointer transition-all shadow-sm font-bold shrink-0"
            title="Vertragshierarchie & BGB § 305b Kollisions-Graph (Einzelauftrag > SLA > AVV > AGB)"
          >
            <Network className="w-3 h-3 text-blue-400" />
            <span className="hidden xl:inline">Hierarchie-Graph</span>
            <span className="xl:hidden">Hierarchie</span>
          </button>
        )}

        {/* Day 45: EU AI Act & BaFin MaRisk AT 7.2 Conformity Auditor Trigger */}
        {onOpenEuAiAct && (
          <button
            onClick={onOpenEuAiAct}
            className="flex items-center gap-1.5 px-2 sm:px-2.5 py-1 rounded-full bg-[var(--surface-card)] border border-violet-500/30 hover:border-violet-500/70 text-violet-400 text-[10px] font-mono cursor-pointer transition-all shadow-sm font-bold shrink-0"
            title="EU AI Act (VO 2024/1689) & BaFin MaRisk AT 7.2 Konformitätsprüfung & Art. 27 FRIA"
          >
            <Cpu className="w-3 h-3 text-violet-400" />
            <span className="hidden xl:inline">EU AI Act</span>
            <span className="xl:hidden">AI Act</span>
          </button>
        )}

        {/* Day 46: NIS-2 & DORA Art. 19 Incident Triage Trigger */}
        {onOpenIncidentTriage && (
          <button
            onClick={onOpenIncidentTriage}
            className="flex items-center gap-1.5 px-2 sm:px-2.5 py-1 rounded-full bg-[var(--surface-card)] border border-orange-500/30 hover:border-orange-500/70 text-orange-400 text-[10px] font-mono cursor-pointer transition-all shadow-sm font-bold shrink-0"
            title="NIS-2 (§ 32 BSIG-E) & DORA Art. 19 Vorfalls-Meldewesen (24h / 72h / 1 Monat)"
          >
            <Siren className="w-3 h-3 text-orange-400" />
            <span className="hidden xl:inline">Meldewesen</span>
            <span className="xl:hidden">NIS-2</span>
          </button>
        )}

        {/* Day 47: DORA Art. 26 TLPT / TIBER-DE Trigger */}
        {onOpenTlpt && (
          <button
            onClick={onOpenTlpt}
            className="flex items-center gap-1.5 px-2 sm:px-2.5 py-1 rounded-full bg-[var(--surface-card)] border border-pink-500/30 hover:border-pink-500/70 text-pink-400 text-[10px] font-mono cursor-pointer transition-all shadow-sm font-bold shrink-0"
            title="DORA Art. 26-27 TLPT & Bundesbank TIBER-DE Red-Team Auditor"
          >
            <Swords className="w-3 h-3 text-pink-400" />
            <span className="hidden xl:inline">TLPT</span>
            <span className="xl:hidden">TLPT</span>
          </button>
        )}

        {/* Day 48: BSI TR-02102-1 & Schrems TIA Trigger */}
        {onOpenCryptoGov && (
          <button
            onClick={onOpenCryptoGov}
            className="flex items-center gap-1.5 px-2 sm:px-2.5 py-1 rounded-full bg-[var(--surface-card)] border border-cyan-500/30 hover:border-cyan-500/70 text-cyan-400 text-[10px] font-mono cursor-pointer transition-all shadow-sm font-bold shrink-0"
            title="BSI TR-02102-1 Krypto-Governance, EU-HSM BYOK/HYOK & Schrems TIA"
          >
            <KeyRound className="w-3 h-3 text-cyan-400" />
            <span className="hidden xl:inline">HSM & TIA</span>
            <span className="xl:hidden">HSM</span>
          </button>
        )}

        {/* Day 50: BSI C5 Type II & Gaia-X Trigger */}
        {onOpenBsiC5 && (
          <button
            onClick={onOpenBsiC5}
            className="flex items-center gap-1.5 px-2 sm:px-2.5 py-1 rounded-full bg-[var(--surface-card)] border border-teal-500/30 hover:border-teal-500/70 text-teal-400 text-[10px] font-mono cursor-pointer transition-all shadow-sm font-bold shrink-0"
            title="BSI C5:2020 Typ II & Gaia-X Cloud-Souveränitäts-Auditor"
          >
            <Server className="w-3 h-3 text-teal-400" />
            <span className="hidden xl:inline">BSI C5</span>
            <span className="xl:hidden">C5</span>
          </button>
        )}

        {/* Day 51: Sovereign FinOps & SLA Credits Trigger */}
        {onOpenFinOpsSla && (
          <button
            onClick={onOpenFinOpsSla}
            className="flex items-center gap-1.5 px-2 sm:px-2.5 py-1 rounded-full bg-[var(--surface-card)] border border-lime-500/30 hover:border-lime-500/70 text-lime-400 text-[10px] font-mono cursor-pointer transition-all shadow-sm font-bold shrink-0"
            title="Sovereign AI FinOps Token-Einsparung & BGB § 339 SLA-Gutschrift Engine"
          >
            <Coins className="w-3 h-3 text-lime-400" />
            <span className="hidden xl:inline">FinOps & SLA</span>
            <span className="xl:hidden">FinOps</span>
          </button>
        )}
        </div>

        {/* High-Craft Sovereign Infrastructure Indicator (Option A) */}
        <div className="relative group hidden 2xl:block">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--surface-card)] border border-[var(--surface-border)] hover:border-emerald-500/40 text-[10px] font-mono cursor-pointer transition-all shadow-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-[var(--foreground)] font-bold">Frankfurt</span>
            <span className="opacity-40">•</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">12ms</span>
          </div>

          {/* Interactive Hover Popover with German Banking Compliance Specs */}
          <div className="absolute top-full right-0 mt-2 w-64 p-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 text-xs shadow-2xl opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto transition-all duration-200 z-50 font-mono">
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800">
              <span className="font-bold text-white text-[11px] flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                SOVEREIGN NODE
              </span>
              <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                ACTIVE
              </span>
            </div>
            <div className="space-y-1.5 text-[10px]">
              <div className="flex justify-between">
                <span className="text-slate-400">Datacenter:</span>
                <span className="text-white font-medium">Frankfurt (eu-central-1)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Standard:</span>
                <span className="text-emerald-400 font-medium">BSI C5 • Type II</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Privacy:</span>
                <span className="text-blue-400 font-medium">DSGVO / BDSG § 26</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Latency:</span>
                <span className="text-slate-300">12ms Round-Trip</span>
              </div>
            </div>
          </div>
        </div>

        {/* User Authentication Status */}
        {user ? (
          <div className="flex items-center gap-1.5 sm:gap-2 bg-[var(--surface-card)] border border-[var(--surface-border)] px-2 sm:px-2.5 py-1 rounded-lg text-xs font-mono shadow-sm shrink-0">
            <div className="flex items-center gap-1.5">
              <div className="w-5 h-5 rounded-full bg-[var(--accent-tangerine)]/15 border border-[var(--accent-tangerine)]/30 flex items-center justify-center text-[var(--accent-tangerine)] font-bold text-[10px]">
                {user.full_name.charAt(0)}
              </div>
              <span className="font-bold text-[var(--foreground)] truncate max-w-[80px] sm:max-w-[110px] hidden md:inline">
                {user.full_name}
              </span>
            </div>
            <span className="text-[9px] px-1.5 py-0.2 rounded bg-[var(--surface-dark)] border border-[var(--surface-border)] uppercase text-[var(--accent-tangerine)] font-bold hidden 2xl:inline">
              {user.role}
            </span>
            <button
              onClick={onLogout}
              title={t.btn_logout}
              className="text-[var(--foreground)] opacity-50 hover:opacity-100 hover:text-rose-500 p-0.5 cursor-pointer ml-1"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => onLayoutChange("login")}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-md transition-all font-mono font-bold text-[11px] shadow-sm cursor-pointer shrink-0 ${
              layoutMode === "login"
                ? "bg-[var(--accent-tangerine)] text-[var(--accent-contrast)]"
                : "bg-[var(--surface-card)] hover:bg-[var(--surface-dark)] border border-[var(--accent-tangerine)]/50 text-[var(--foreground)]"
            }`}
          >
            <Lock className="w-3 h-3 text-[var(--accent-tangerine)]" />
            <span>{t.btn_sign_in}</span>
          </button>
        )}

        {/* Official Certificate Export Button (Active in Workspace) */}
        {layoutMode !== "portal" && layoutMode !== "login" && (
          <button
            onClick={onOpenCertificate}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--accent-tangerine)] hover:opacity-90 text-[var(--accent-contrast)] font-mono font-black text-[11px] transition-all shadow-sm cursor-pointer uppercase tracking-wider shrink-0"
            title="Official BaFin / DIN 66399 Compliance Certificate"
          >
            <Award className="w-3.5 h-3.5 stroke-[2.5]" />
            <span className="hidden xl:inline">{t.btn_certificate}</span>
          </button>
        )}

        {/* Theme Palette Switcher with Modern Lucide Icons */}
        <div className="flex items-center bg-[var(--surface-card)] border border-[var(--surface-border)] rounded-md p-0.5 font-mono text-[10px] shadow-sm">
          <button
            onClick={() => onThemeChange("cyber")}
            className={`p-1.5 rounded transition-all font-bold cursor-pointer flex items-center justify-center ${
              theme === "cyber"
                ? "bg-[var(--accent-tangerine)] text-black shadow-sm"
                : "text-[var(--foreground)] opacity-60 hover:opacity-100"
            }`}
            title="Cyber-Onyx Dark Mode"
          >
            <Zap className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onThemeChange("bauhaus")}
            className={`p-1.5 rounded transition-all font-bold cursor-pointer flex items-center justify-center ${
              theme === "bauhaus"
                ? "bg-[var(--accent-tangerine)] text-white shadow-sm"
                : "text-[var(--foreground)] opacity-60 hover:opacity-100"
            }`}
            title="Bauhaus German Architectural Light Mode"
          >
            <Sun className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onThemeChange("terminal")}
            className={`p-1.5 rounded transition-all font-bold cursor-pointer flex items-center justify-center ${
              theme === "terminal"
                ? "bg-[var(--accent-tangerine)] text-black shadow-sm"
                : "text-[var(--foreground)] opacity-60 hover:opacity-100"
            }`}
            title="Prussian Navy Terminal Mode"
          >
            <Terminal className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Language Switcher DE | EN */}
        <div className="flex items-center bg-[var(--surface-card)] border border-[var(--surface-border)] rounded-md p-0.5 font-mono text-[10px] shadow-sm">
          <Globe className="w-3 h-3 text-[var(--foreground)] opacity-40 ml-1 mr-0.5" />
          <button
            onClick={() => onToggleLang("DE")}
            className={`px-1.5 py-0.5 rounded transition-all font-bold cursor-pointer ${
              lang === "DE"
                ? "bg-[var(--accent-tangerine)] text-[var(--accent-contrast)] shadow-sm"
                : "text-[var(--foreground)] opacity-60 hover:opacity-100"
            }`}
            title="Deutsche Spracheinstellung"
          >
            DE
          </button>
          <button
            onClick={() => onToggleLang("EN")}
            className={`px-1.5 py-0.5 rounded transition-all font-bold cursor-pointer ${
              lang === "EN"
                ? "bg-[var(--accent-tangerine)] text-[var(--accent-contrast)] shadow-sm"
                : "text-[var(--foreground)] opacity-60 hover:opacity-100"
            }`}
            title="English Language Mode"
          >
            EN
          </button>
        </div>
      </div>
    </header>
  );
}

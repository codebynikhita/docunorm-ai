"use client";

import React, { useState, useEffect } from "react";
import { Header, Theme, LayoutMode } from "@/components/Header";
import { Sidebar } from "@/components/Sidebar";
import { DocumentViewer } from "@/components/DocumentViewer";
import { AuditPanel, CitationItem } from "@/components/AuditorPanel";
import { ExecutiveDashboard } from "@/components/ExecutiveDashboard";
import { IngestionModal } from "@/components/IngestionModal";
import { AuditCertificateModal } from "@/components/AuditCertificateModal";
import { ZugferdInspectorModal } from "@/components/ZugferdInspectorModal";
import { DoraExitInspectorModal } from "@/components/DoraExitInspectorModal";
import { DoraSubcontractorModal } from "@/components/DoraSubcontractorModal";
import { AuditRightsModal } from "@/components/AuditRightsModal";
import { CommandPalette } from "@/components/CommandPalette";
import { AuthModal } from "@/components/AuthModal";
import { LandingPage } from "@/components/LandingPage";
import { LoginPage } from "@/components/LoginPage";
import { StandaloneAuditorStudio } from "@/components/StandaloneAuditorStudio";
import { RemediationModal } from "@/components/RemediationModal";
import { TableInspectorModal } from "@/components/TableInspectorModal";
import { AuditReportExporterModal } from "@/components/AuditReportExporterModal";
import { LkSGAuditPanel } from "@/components/LkSGAuditPanel";
import { NegotiationBattlecardModal } from "@/components/NegotiationBattlecardModal";
import { PortfolioGovernanceCockpit } from "@/components/PortfolioGovernanceCockpit";
import { TenantSelectorModal } from "@/components/TenantSelectorModal";
import { SystemObservabilityModal } from "@/components/SystemObservabilityModal";
import { EnterpriseHardeningModal } from "@/components/EnterpriseHardeningModal";
import { RegulatoryConflictMatrixModal } from "@/components/RegulatoryConflictMatrixModal";
import { RegTechHorizonModal } from "@/components/RegTechHorizonModal";
import { DoraRegisterRemediationModal } from "@/components/DoraRegisterRemediationModal";
import { NegotiationSimulatorModal } from "@/components/NegotiationSimulatorModal";
import { RagasEvalModal } from "@/components/RagasEvalModal";
import { ContractHierarchyModal } from "@/components/ContractHierarchyModal";
import { EuAiActModal } from "@/components/EuAiActModal";
import { IncidentTriageModal } from "@/components/IncidentTriageModal";
import { TlptAuditorModal } from "@/components/TlptAuditorModal";
import { CryptoGovernanceModal } from "@/components/CryptoGovernanceModal";
import { BsiC5Modal } from "@/components/BsiC5Modal";
import { FinOpsSlaModal } from "@/components/FinOpsSlaModal";
import { GovernanceHubModal } from "@/components/GovernanceHubModal";
import { Language } from "@/lib/i18n";
import { uploadDocument, listDocuments, UserProfile, DocumentItem, TenantItem, getCurrentTenantContext } from "@/lib/api";
import { Bot } from "lucide-react";

export default function Home() {
  const [lang, setLang] = useState<Language>("DE");
  const [theme, setTheme] = useState<Theme>("bauhaus");
  const [layoutMode, setLayoutMode] = useState<LayoutMode>("portal");

  // User Authentication State
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const [activeTab, setActiveTab] = useState<
    "documents" | "dora" | "subcontractor" | "lksg" | "zugferd" | "audit_log" | "auditor" | "audit_rights"
  >("documents");
  const [documentId, setDocumentId] = useState<string | null>(null);
  const [documentName, setDocumentName] = useState<string>("");
  const [availableDocuments, setAvailableDocuments] = useState<DocumentItem[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isIngestModalOpen, setIsIngestModalOpen] = useState(false);
  const [isCertificateOpen, setIsCertificateOpen] = useState(false);
  const [isZugferdModalOpen, setIsZugferdModalOpen] = useState(false);
  const [zugferdInitialMode, setZugferdInitialMode] = useState<"single" | "batch">("single");
  const [isDoraExitModalOpen, setIsDoraExitModalOpen] = useState(false);
  const [isDoraSubcontractorModalOpen, setIsDoraSubcontractorModalOpen] = useState(false);
  const [isAuditRightsModalOpen, setIsAuditRightsModalOpen] = useState(false);
  const [isRemediationModalOpen, setIsRemediationModalOpen] = useState(false);
  const [isTableInspectorOpen, setIsTableInspectorOpen] = useState(false);
  const [isDinReportModalOpen, setIsDinReportModalOpen] = useState(false);
  const [isLkSGAuditOpen, setIsLkSGAuditOpen] = useState(false);
  const [isNegotiationBattlecardOpen, setIsNegotiationBattlecardOpen] = useState(false);
  const [isPortfolioCockpitOpen, setIsPortfolioCockpitOpen] = useState(false);
  const [isTenantModalOpen, setIsTenantModalOpen] = useState(false);
  const [isObservabilityOpen, setIsObservabilityOpen] = useState(false);
  const [isHardeningModalOpen, setIsHardeningModalOpen] = useState(false);
  const [isConflictMatrixOpen, setIsConflictMatrixOpen] = useState(false);
  const [isHorizonModalOpen, setIsHorizonModalOpen] = useState(false);
  const [isDoraRegisterModalOpen, setIsDoraRegisterModalOpen] = useState(false);
  const [isNegotiationSimOpen, setIsNegotiationSimOpen] = useState(false);
  const [isRagasEvalModalOpen, setIsRagasEvalModalOpen] = useState(false);
  const [isContractHierarchyModalOpen, setIsContractHierarchyModalOpen] = useState(false);
  const [isEuAiActModalOpen, setIsEuAiActModalOpen] = useState(false);
  const [isIncidentTriageModalOpen, setIsIncidentTriageModalOpen] = useState(false);
  const [isTlptModalOpen, setIsTlptModalOpen] = useState(false);
  const [isCryptoGovModalOpen, setIsCryptoGovModalOpen] = useState(false);
  const [isBsiC5ModalOpen, setIsBsiC5ModalOpen] = useState(false);
  const [isFinOpsSlaModalOpen, setIsFinOpsSlaModalOpen] = useState(false);
  const [isGovernanceHubOpen, setIsGovernanceHubOpen] = useState(false);
  const [activeTenant, setActiveTenant] = useState<TenantItem | null>(null);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [isFloatingAuditorOpen, setIsFloatingAuditorOpen] = useState(true);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [activeHighlight, setActiveHighlight] = useState<{
    page_number: number;
    box: [number, number, number, number];
    label?: string;
    snippet?: string;
  } | null>(null);

  // Restore User Session & Language Preference from localStorage on mount
  useEffect(() => {
    const savedLang = localStorage.getItem("docunorm_lang") as Language;
    if (savedLang === "DE" || savedLang === "EN") {
      setLang(savedLang);
    }

    const savedSidebar = localStorage.getItem("docunorm_sidebar_collapsed");
    if (savedSidebar === "true") {
      setIsSidebarCollapsed(true);
    }

    const savedUser = localStorage.getItem("docunorm_user");
    const savedToken = localStorage.getItem("docunorm_token");
    if (savedUser && savedToken) {
      try {
        const parsed = JSON.parse(savedUser);
        setUser(parsed);
        setLayoutMode("workbench");
      } catch {
        localStorage.removeItem("docunorm_user");
        localStorage.removeItem("docunorm_token");
        setUser(null);
        setLayoutMode("portal");
      }
    } else {
      setUser(null);
      setLayoutMode("portal");
    }

    getCurrentTenantContext()
      .then((t) => setActiveTenant(t))
      .catch((err) => console.debug("Initial tenant load skipped:", err));
  }, []);

  const handleToggleLang = (newLang: Language) => {
    setLang(newLang);
    try {
      localStorage.setItem("docunorm_lang", newLang);
    } catch (e) {
      console.warn("Could not save language to localStorage", e);
    }
  };

  // Load available documents list and auto-select active or first document
  useEffect(() => {
    async function initDocumentList() {
      const docs = await listDocuments();
      if (docs && docs.length > 0) {
        setAvailableDocuments(docs);
        const savedDocId = localStorage.getItem("docunorm_active_document_id");
        const validSavedId = savedDocId && savedDocId !== "null" && savedDocId !== "undefined" ? savedDocId : null;
        const docToSelect = (validSavedId && docs.find((d: any) => d.id === validSavedId)) || docs[0];
        if (docToSelect) {
          setDocumentId(docToSelect.id);
          setDocumentName(docToSelect.filename);
          setTotalPages(docToSelect.total_pages || 1);
          setCurrentPage(1);
          localStorage.setItem("docunorm_active_document_id", docToSelect.id);
        }
      }
    }
    initDocumentList();
  }, []);

  // Silicon Valley Command Palette (⌘K / Ctrl+K) Global Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Route Guard: Ensure unauthenticated users cannot access Workbench/Auditor without signing in
  useEffect(() => {
    if (!user && layoutMode !== "portal" && layoutMode !== "login") {
      setLayoutMode("portal");
    }
  }, [user, layoutMode]);

  const handleSelectDocument = (doc: any) => {
    if (!doc) {
      setDocumentId(null);
      setDocumentName("");
      setTotalPages(1);
      setCurrentPage(1);
      setActiveHighlight(null);
      localStorage.removeItem("docunorm_active_document_id");
      return;
    }
    setDocumentId(doc.id);
    setDocumentName(doc.filename);
    setTotalPages(doc.total_pages || 1);
    setCurrentPage(1);
    setActiveHighlight(null);
    localStorage.setItem("docunorm_active_document_id", doc.id);
  };

  const handleSelectCitation = (citation: CitationItem) => {
    setCurrentPage(citation.page_number);
    setActiveHighlight({
      page_number: citation.page_number,
      box: citation.box,
      label: `${citation.source_tag} Cited`,
      snippet: citation.snippet,
    });
  };

  const handleUploadFile = async (file: File) => {
    setPendingFile(file);
    setIsIngestModalOpen(true);
    setIsUploading(true);
    setUploadError(null);
    try {
      const res = await uploadDocument(file);
      setDocumentId(res.document.id);
      setDocumentName(res.document.filename);
      setTotalPages(res.document.total_pages || 1);
      setCurrentPage(1);
      setActiveHighlight(null);

      // Refresh list
      const updatedDocs = await listDocuments();
      setAvailableDocuments(updatedDocs);
    } catch (err: any) {
      setUploadError(err.message || "Failed to upload document");
      setIsIngestModalOpen(false);
    } finally {
      setIsUploading(false);
    }
  };

  const handleAuthSuccess = (authUser: UserProfile, token: string) => {
    setUser(authUser);
    setIsAuthModalOpen(false);
    setLayoutMode("workbench");
  };

  const handleLogout = () => {
    localStorage.removeItem("docunorm_user");
    localStorage.removeItem("docunorm_token");
    setUser(null);
    setLayoutMode("portal");
  };

  const handleEnterAsDemo = (role: "siemens" | "bafin") => {
    const demoUser: UserProfile =
      role === "siemens"
        ? {
            id: "demo-weber",
            email: "dr.weber@siemens.de",
            full_name: "Dr. M. Weber",
            role: "auditor",
            tenant_id: "siemens-ag",
            organization: "Siemens AG",
          }
        : {
            id: "demo-bafin",
            email: "auditor@bafin.de",
            full_name: "BaFin Lead Auditor",
            role: "admin",
            tenant_id: "bafin-supervisory",
            organization: "Bundesanstalt für Finanzdienstleistungsaufsicht",
          };
    localStorage.setItem("docunorm_user", JSON.stringify(demoUser));
    localStorage.setItem("docunorm_token", "demo-token-" + Date.now());
    setUser(demoUser);
    setLayoutMode("workbench");
  };

  const handleToggleSidebar = () => {
    setIsSidebarCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem("docunorm_sidebar_collapsed", String(next));
      return next;
    });
  };

  const handleOpenZugferdSingle = () => {
    setZugferdInitialMode("single");
    setIsZugferdModalOpen(true);
  };

  const handleOpenZugferdBatch = () => {
    setZugferdInitialMode("batch");
    setIsZugferdModalOpen(true);
  };

  return (
    <div
      data-theme={theme}
      className="flex flex-col h-screen overflow-hidden bg-[var(--background)] text-[var(--foreground)] font-sans transition-colors duration-200"
    >
      {/* Top Enterprise Header with Theme & Layout Switchers */}
      <Header
        lang={lang}
        onToggleLang={handleToggleLang}
        theme={theme}
        onThemeChange={(th) => setTheme(th)}
        layoutMode={layoutMode}
        onLayoutChange={(lm) => setLayoutMode(lm)}
        onOpenCertificate={() => setIsCertificateOpen(true)}
        user={user}
        onLogout={handleLogout}
        isSidebarCollapsed={isSidebarCollapsed}
        onToggleSidebar={handleToggleSidebar}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
        onOpenTenantSelector={() => setIsTenantModalOpen(true)}
        onOpenGovernanceHub={() => setIsGovernanceHubOpen(true)}
        activeTenantName={activeTenant ? `Mandant: ${activeTenant.name.split(" ")[0]}` : undefined}
      />

      {/* Upload Error Banner if present */}
      {uploadError && (
        <div className="bg-rose-500/15 border-b border-rose-500/30 px-6 py-2 text-xs text-rose-500 flex items-center justify-between z-50 font-mono">
          <span>Error: {uploadError}</span>
          <button
            onClick={() => setUploadError(null)}
            className="hover:opacity-100 font-bold cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* 1. Public Landing Portal (Overview) */}
      {layoutMode === "portal" ? (
        <LandingPage
          lang={lang}
          user={user}
          onOpenAuth={() => setLayoutMode("login")}
          onEnterAsDemo={handleEnterAsDemo}
          onExploreWorkbench={() => {
            if (!user) {
              setLayoutMode("login");
            } else {
              setLayoutMode("workbench");
            }
          }}
        />
      ) : layoutMode === "login" ? (
        /* 2. Dedicated Institutional Sign In & Registration Page */
        <LoginPage
          lang={lang}
          onAuthSuccess={handleAuthSuccess}
          onBackToOverview={() => setLayoutMode("portal")}
        />
      ) : (
        /* Authenticated Application Shell with Sidebar + Main Viewport */
        <div className="flex-1 flex overflow-hidden min-w-0">
          {/* Zone 1: Mini Compliance Navigation Sidebar */}
          <Sidebar
            lang={lang}
            activeTab={activeTab}
            isCollapsed={isSidebarCollapsed}
            onToggleCollapse={handleToggleSidebar}
            onTabChange={(tab) => {
              setActiveTab(tab);
              if (tab === "auditor") {
                setLayoutMode("auditor");
              } else if (tab === "dora") {
                setIsDoraExitModalOpen(true);
              } else if (tab === "subcontractor") {
                setIsDoraSubcontractorModalOpen(true);
              } else if (tab === "audit_rights") {
                setIsAuditRightsModalOpen(true);
              } else if (tab === "lksg") {
                setIsLkSGAuditOpen(true);
              } else if (tab === "zugferd") {
                handleOpenZugferdSingle();
              } else if (tab === "audit_log") {
                setIsCertificateOpen(true);
              } else if (tab === "documents") {
                setLayoutMode("workbench");
              }
            }}
            documentCount={availableDocuments.length}
          />

          {/* Dynamic Viewport Switcher */}
          {layoutMode === "auditor" ? (
            /* DEDICATED STANDALONE AI COMPLIANCE AUDITOR STUDIO */
            <StandaloneAuditorStudio
              lang={lang}
              documentId={documentId}
              documentName={documentName}
              availableDocuments={availableDocuments}
              onSelectDocument={handleSelectDocument}
              onSwitchToWorkbench={() => setLayoutMode("workbench")}
              onOpenWorkbenchWithCitation={(page, bbox) => {
                setCurrentPage(page);
                setActiveHighlight({
                  page_number: page,
                  box: bbox,
                  label: "Cited Source",
                });
                setLayoutMode("workbench");
              }}
            />
          ) : layoutMode === "executive" ? (
            /* Template 2: Executive Compliance Cockpit */
            <main className="flex-1 flex overflow-hidden bg-[var(--background)] min-w-0">
              <ExecutiveDashboard
                lang={lang}
                documentId={documentId}
                documentName={documentName}
                availableDocuments={availableDocuments}
                onSelectDocument={handleSelectDocument}
                onAuditQuery={() => setLayoutMode("auditor")}
                onSwitchToWorkbench={() => setLayoutMode("workbench")}
                onOpenDinReport={() => setIsDinReportModalOpen(true)}
                onOpenPortfolioCockpit={() => setIsPortfolioCockpitOpen(true)}
              />
            </main>
          ) : layoutMode === "focus" ? (
            /* Template 3: Full-Screen Document Focus Canvas with Floating Auditor */
            <main className="flex-1 flex relative overflow-hidden bg-[var(--background)] min-w-0">
              <DocumentViewer
                lang={lang}
                documentId={documentId}
                documentName={documentName}
                availableDocuments={availableDocuments}
                onSelectDocument={handleSelectDocument}
                currentPage={currentPage}
                totalPages={totalPages}
                isUploading={isUploading}
                activeHighlight={activeHighlight}
                onUploadFile={handleUploadFile}
                onPageChange={(page) => setCurrentPage(page)}
                onOpenDoraExit={() => setIsDoraExitModalOpen(true)}
                onOpenDoraSubcontractor={() => setIsDoraSubcontractorModalOpen(true)}
                onOpenAuditRights={() => setIsAuditRightsModalOpen(true)}
                onOpenRemediation={() => setIsRemediationModalOpen(true)}
                onOpenTableInspector={() => setIsTableInspectorOpen(true)}
                onOpenLkSGAudit={() => setIsLkSGAuditOpen(true)}
                onOpenNegotiationBattlecard={() => setIsNegotiationBattlecardOpen(true)}
                onOpenZugferd={handleOpenZugferdSingle}
                onOpenZugferdBatch={handleOpenZugferdBatch}
              />

              {/* Floating Glass Auditor HUD */}
              <div className="absolute top-4 right-4 z-40">
                {isFloatingAuditorOpen ? (
                  <div className="relative">
                    <button
                      onClick={() => setIsFloatingAuditorOpen(false)}
                      className="absolute -top-3 -right-3 z-50 w-7 h-7 rounded-full bg-[var(--accent-tangerine)] text-[var(--accent-contrast)] font-black flex items-center justify-center text-xs shadow-lg cursor-pointer"
                    >
                      ✕
                    </button>
                    <AuditPanel
                      lang={lang}
                      documentId={documentId}
                      onSelectCitation={handleSelectCitation}
                      floating={true}
                    />
                  </div>
                ) : (
                  <button
                    onClick={() => setIsFloatingAuditorOpen(true)}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-[var(--accent-tangerine)] text-[var(--accent-contrast)] font-mono font-bold text-xs shadow-2xl hover:opacity-90 transition-all cursor-pointer"
                  >
                    <Bot className="w-4 h-4 stroke-[2.5]" />
                    <span>Auditor HUD</span>
                  </button>
                )}
              </div>
            </main>
          ) : (
            /* Template 1: Classic Split Dual-Workbench */
            <main className="flex-1 flex overflow-hidden bg-[var(--background)] min-w-0">
              <DocumentViewer
                lang={lang}
                documentId={documentId}
                documentName={documentName}
                availableDocuments={availableDocuments}
                onSelectDocument={handleSelectDocument}
                currentPage={currentPage}
                totalPages={totalPages}
                isUploading={isUploading}
                activeHighlight={activeHighlight}
                onUploadFile={handleUploadFile}
                onPageChange={(page) => setCurrentPage(page)}
                onOpenDoraExit={() => setIsDoraExitModalOpen(true)}
                onOpenDoraSubcontractor={() => setIsDoraSubcontractorModalOpen(true)}
                onOpenAuditRights={() => setIsAuditRightsModalOpen(true)}
                onOpenRemediation={() => setIsRemediationModalOpen(true)}
                onOpenTableInspector={() => setIsTableInspectorOpen(true)}
                onOpenLkSGAudit={() => setIsLkSGAuditOpen(true)}
                onOpenNegotiationBattlecard={() => setIsNegotiationBattlecardOpen(true)}
                onOpenZugferd={handleOpenZugferdSingle}
                onOpenZugferdBatch={handleOpenZugferdBatch}
              />
            </main>
          )}
        </div>
      )}

      {/* Authentication Modal (Sign In & Sign Up) */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        lang={lang}
        onAuthSuccess={handleAuthSuccess}
      />

      {/* Advanced Regulatory Ingestion Telemetry Modal */}
      <IngestionModal
        isOpen={isIngestModalOpen}
        lang={lang}
        filename={pendingFile?.name || "document.pdf"}
        fileSizeBytes={pendingFile?.size || 0}
        onComplete={() => setIsIngestModalOpen(false)}
      />

      {/* Official BaFin / DIN 66399 Regulatory Certificate Modal */}
      <AuditCertificateModal
        isOpen={isCertificateOpen}
        onClose={() => setIsCertificateOpen(false)}
        lang={lang}
        documentId={documentId || undefined}
        documentName={documentName}
        availableDocuments={availableDocuments}
        onSelectDocument={handleSelectDocument}
      />

      {/* ZUGFeRD 2.3 XML vs Visual PDF Discrepancy Inspector Modal */}
      <ZugferdInspectorModal
        isOpen={isZugferdModalOpen}
        onClose={() => setIsZugferdModalOpen(false)}
        lang={lang}
        documentId={documentId || undefined}
        documentName={documentName}
        availableDocuments={availableDocuments}
        onSelectDocument={handleSelectDocument}
        initialMode={zugferdInitialMode}
      />

      {/* EU DORA Art. 30(2) & BaFin Exit Strategy Regulatory Inspector Modal */}
      <DoraExitInspectorModal
        isOpen={isDoraExitModalOpen}
        onClose={() => setIsDoraExitModalOpen(false)}
        lang={lang}
        documentId={documentId || undefined}
        documentName={documentName}
        availableDocuments={availableDocuments}
        onSelectDocument={handleSelectDocument}
        onJumpToCitation={(page, bbox) => {
          setCurrentPage(page);
          if (bbox) {
            setActiveHighlight({
              page_number: page,
              box: bbox,
              label: "DORA Art. 30(2) Clause Evidence",
            });
          }
          setLayoutMode("workbench");
        }}
      />

      {/* EU DORA Art. 30(3) & BaFin Sub-Outsourcing & Cascading Risk Inspector Modal */}
      <DoraSubcontractorModal
        isOpen={isDoraSubcontractorModalOpen}
        onClose={() => setIsDoraSubcontractorModalOpen(false)}
        lang={lang}
        documentId={documentId || undefined}
        documentName={documentName}
        availableDocuments={availableDocuments}
        onSelectDocument={handleSelectDocument}
        onJumpToCitation={(page, bbox) => {
          setCurrentPage(page);
          if (bbox) {
            setActiveHighlight({
              page_number: page,
              box: bbox,
              label: "DORA Art. 30(3) Subcontractor Evidence",
            });
          }
          setLayoutMode("workbench");
        }}
      />

      {/* KWG § 25b & EU DORA Art. 30(3)(e) Supervisory Audit Rights & DIN 5008 Letter Modal */}
      <AuditRightsModal
        isOpen={isAuditRightsModalOpen}
        onClose={() => setIsAuditRightsModalOpen(false)}
        lang={lang}
        documentId={documentId || undefined}
        documentName={documentName}
        availableDocuments={availableDocuments}
        onSelectDocument={handleSelectDocument}
        onJumpToCitation={(page, bbox) => {
          setCurrentPage(page);
          if (bbox) {
            setActiveHighlight({
              page_number: page,
              box: bbox,
              label: "KWG § 25b / DORA Art. 30(3)(e) Audit Evidence",
            });
          }
          setLayoutMode("workbench");
        }}
      />

      {/* BGB § 311 Contract Amendment & Redline Diff Synthesizer Modal */}
      <RemediationModal
        isOpen={isRemediationModalOpen}
        onClose={() => setIsRemediationModalOpen(false)}
        documentId={documentId}
        documentName={documentName}
        lang={lang}
      />

      {/* SLA-Tabellen & Pönalen-Inspektor Modal (DORA Art. 30) */}
      <TableInspectorModal
        isOpen={isTableInspectorOpen}
        onClose={() => setIsTableInspectorOpen(false)}
        lang={lang}
        documentId={documentId}
        documentName={documentName}
        availableDocuments={availableDocuments}
        onSelectDocument={handleSelectDocument}
        onJumpToCitation={(page, bbox) => {
          setCurrentPage(page);
          if (bbox) {
            setActiveHighlight({
              page_number: page,
              box: bbox,
              label: lang === "DE" ? "SLA-Tabelle / Klausel-Zelle" : "SLA Table / Cell",
            });
          }
          setLayoutMode("workbench");
        }}
      />

      {/* DIN 5008 / ISO 19011 Regulatory Audit Report PDF Exporter Modal */}
      <AuditReportExporterModal
        isOpen={isDinReportModalOpen}
        onClose={() => setIsDinReportModalOpen(false)}
        documentId={documentId}
        documentName={documentName}
        lang={lang}
      />

      {/* LkSG German Supply Chain Due Diligence & BAFA Audit Modal */}
      <LkSGAuditPanel
        isOpen={isLkSGAuditOpen}
        onClose={() => setIsLkSGAuditOpen(false)}
        lang={lang}
        documentId={documentId}
        documentName={documentName}
        onJumpToCitation={(page) => {
          setCurrentPage(page);
          setIsLkSGAuditOpen(false);
          setLayoutMode("workbench");
        }}
      />

      {/* Sovereign Negotiation Battlecard & Schrems II TIA Modal */}
      <NegotiationBattlecardModal
        isOpen={isNegotiationBattlecardOpen}
        onClose={() => setIsNegotiationBattlecardOpen(false)}
        lang={lang}
        documentId={documentId || undefined}
        onJumpToCitation={(cit) => {
          setCurrentPage(cit.page_number);
          setIsNegotiationBattlecardOpen(false);
          setLayoutMode("workbench");
        }}
      />

      {/* BAFA Annual Due Diligence & Supply Chain Portfolio Governance Cockpit (§ 10 LkSG) */}
      <PortfolioGovernanceCockpit
        isOpen={isPortfolioCockpitOpen}
        onClose={() => setIsPortfolioCockpitOpen(false)}
        lang={lang}
        onSelectDocument={(docId) => {
          const doc = availableDocuments.find((d) => d.id === docId);
          if (doc) {
            setDocumentId(doc.id);
            setDocumentName(doc.filename);
          }
          setIsPortfolioCockpitOpen(false);
          setLayoutMode("workbench");
        }}
      />

      {/* Silicon Valley Command Palette & Spotlight (⌘K / Ctrl+K) */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        lang={lang}
        onToggleLang={() => handleToggleLang(lang === "DE" ? "EN" : "DE")}
        onOpenWorkbench={() => {
          if (!user) setLayoutMode("login");
          else setLayoutMode("workbench");
        }}
        onOpenAuditor={() => {
          if (!user) setLayoutMode("login");
          else setLayoutMode("auditor");
        }}
        onOpenDoraExit={() => setIsDoraExitModalOpen(true)}
        onOpenDoraSubcontractor={() => setIsDoraSubcontractorModalOpen(true)}
        onOpenAuditRights={() => setIsAuditRightsModalOpen(true)}
        onOpenRemediation={() => setIsRemediationModalOpen(true)}
        onOpenTableInspector={() => setIsTableInspectorOpen(true)}
        onOpenLkSGAudit={() => setIsLkSGAuditOpen(true)}
        onOpenNegotiationBattlecard={() => setIsNegotiationBattlecardOpen(true)}
        onOpenPortfolioCockpit={() => setIsPortfolioCockpitOpen(true)}
        onOpenZugferd={handleOpenZugferdSingle}
        onOpenZugferdBatch={handleOpenZugferdBatch}
        onOpenCertificate={() => setIsCertificateOpen(true)}
        onOpenObservability={() => setIsObservabilityOpen(true)}
        onOpenHardening={() => setIsHardeningModalOpen(true)}
        onOpenConflictMatrix={() => setIsConflictMatrixOpen(true)}
        onOpenHorizonScanner={() => setIsHorizonModalOpen(true)}
        onOpenDoraRegister={() => setIsDoraRegisterModalOpen(true)}
        onOpenNegotiationSim={() => setIsNegotiationSimOpen(true)}
        onOpenRagasEval={() => setIsRagasEvalModalOpen(true)}
        onOpenContractHierarchy={() => setIsContractHierarchyModalOpen(true)}
        onOpenEuAiAct={() => setIsEuAiActModalOpen(true)}
        onOpenIncidentTriage={() => setIsIncidentTriageModalOpen(true)}
        onOpenTlpt={() => setIsTlptModalOpen(true)}
        onOpenCryptoGov={() => setIsCryptoGovModalOpen(true)}
        onOpenBsiC5={() => setIsBsiC5ModalOpen(true)}
        onOpenFinOpsSla={() => setIsFinOpsSlaModalOpen(true)}
        availableDocuments={availableDocuments}
        onSelectDocument={handleSelectDocument}
      />

      {/* Enterprise Multi-Tenant Partitioning & RLS Modal (GDPR Art. 32 / BaFin KWG § 25b) */}
      <TenantSelectorModal
        isOpen={isTenantModalOpen}
        onClose={() => setIsTenantModalOpen(false)}
        onTenantSwitched={(tenant) => {
          setActiveTenant(tenant);
          // Refresh documents for the new tenant partition
          listDocuments().then((docs) => {
            setAvailableDocuments(docs);
            if (docs.length > 0) {
              setDocumentId(docs[0].id);
              setDocumentName(docs[0].filename);
            } else {
              setDocumentId(null);
              setDocumentName("");
            }
          });
        }}
      />

      {/* Day 34: Prometheus & OpenTelemetry Regulatory Performance Instrumentation Modal */}
      <SystemObservabilityModal
        isOpen={isObservabilityOpen}
        onClose={() => setIsObservabilityOpen(false)}
        lang={lang}
      />

      {/* Day 35: Week 5 Capstone Enterprise Hardening Benchmark Modal */}
      <EnterpriseHardeningModal
        isOpen={isHardeningModalOpen}
        onClose={() => setIsHardeningModalOpen(false)}
        lang={lang}
      />

      {/* Day 38: Cross-Regulatory Conflict & Jurisdictional Incompatibility Matrix Modal */}
      <RegulatoryConflictMatrixModal
        isOpen={isConflictMatrixOpen}
        onClose={() => setIsConflictMatrixOpen(false)}
        documentId={documentId}
        documentName={documentName}
        lang={lang}
      />

      {/* Day 39: RegTech Horizon Scanner & Contract Drift Modal */}
      <RegTechHorizonModal
        isOpen={isHorizonModalOpen}
        onClose={() => setIsHorizonModalOpen(false)}
        documentId={documentId || undefined}
        documentFilename={documentName || undefined}
      />

      {/* Day 40: DORA Art. 28(3) Register of Information & Batch Remediation Modal */}
      <DoraRegisterRemediationModal
        isOpen={isDoraRegisterModalOpen}
        onClose={() => setIsDoraRegisterModalOpen(false)}
      />

      {/* Day 41: Autonomous AI Contract Negotiation Simulator Modal */}
      <NegotiationSimulatorModal
        isOpen={isNegotiationSimOpen}
        onClose={() => setIsNegotiationSimOpen(false)}
        documentId={documentId || undefined}
        documentFilename={documentName || undefined}
      />

      {/* Day 43: Autonomous Ragas & TruLens Regulatory Evaluation Modal */}
      <RagasEvalModal
        isOpen={isRagasEvalModalOpen}
        onClose={() => setIsRagasEvalModalOpen(false)}
      />

      {/* Day 44: Multi-Document Contract Hierarchy & Statutory Precedence Graph Modal */}
      <ContractHierarchyModal
        isOpen={isContractHierarchyModalOpen}
        onClose={() => setIsContractHierarchyModalOpen(false)}
      />

      {/* Day 45: EU AI Act (VO 2024/1689) & BaFin MaRisk AT 7.2 Conformity Auditor Modal */}
      <EuAiActModal
        isOpen={isEuAiActModalOpen}
        onClose={() => setIsEuAiActModalOpen(false)}
        documentId={documentId || undefined}
        documentFilename={documentName || undefined}
      />

      {/* Day 46: NIS-2 & DORA Art. 19 Incident Triage Modal */}
      <IncidentTriageModal
        isOpen={isIncidentTriageModalOpen}
        onClose={() => setIsIncidentTriageModalOpen(false)}
      />

      {/* Day 47: DORA Art. 26 TLPT / TIBER-DE Auditor Modal */}
      <TlptAuditorModal
        isOpen={isTlptModalOpen}
        onClose={() => setIsTlptModalOpen(false)}
      />

      {/* Day 48: BSI TR-02102-1 Crypto & Schrems TIA Modal */}
      <CryptoGovernanceModal
        isOpen={isCryptoGovModalOpen}
        onClose={() => setIsCryptoGovModalOpen(false)}
      />

      {/* Day 50: BSI C5 Type II & Gaia-X Sovereign Cloud Modal */}
      <BsiC5Modal
        isOpen={isBsiC5ModalOpen}
        onClose={() => setIsBsiC5ModalOpen(false)}
      />

      {/* Day 51: Sovereign FinOps & BGB § 339 SLA Credit Modal */}
      <FinOpsSlaModal
        isOpen={isFinOpsSlaModalOpen}
        onClose={() => setIsFinOpsSlaModalOpen(false)}
      />

      {/* Unified RegTech Governance & AI Engineering Hub Modal */}
      <GovernanceHubModal
        isOpen={isGovernanceHubOpen}
        onClose={() => setIsGovernanceHubOpen(false)}
        onOpenObservability={() => setIsObservabilityOpen(true)}
        onOpenHardening={() => setIsHardeningModalOpen(true)}
        onOpenConflictMatrix={() => setIsConflictMatrixOpen(true)}
        onOpenHorizonScanner={() => setIsHorizonModalOpen(true)}
        onOpenDoraRegister={() => setIsDoraRegisterModalOpen(true)}
        onOpenNegotiationSim={() => setIsNegotiationSimOpen(true)}
        onOpenRagasEval={() => setIsRagasEvalModalOpen(true)}
        onOpenContractHierarchy={() => setIsContractHierarchyModalOpen(true)}
        onOpenEuAiAct={() => setIsEuAiActModalOpen(true)}
        onOpenIncidentTriage={() => setIsIncidentTriageModalOpen(true)}
        onOpenTlpt={() => setIsTlptModalOpen(true)}
        onOpenCryptoGov={() => setIsCryptoGovModalOpen(true)}
        onOpenBsiC5={() => setIsBsiC5ModalOpen(true)}
        onOpenFinOpsSla={() => setIsFinOpsSlaModalOpen(true)}
      />
    </div>
  );
}

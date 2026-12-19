# DocuNorm AI — German Resume & Tech Lead Interview Playbook

> **Goal:** Present DocuNorm AI clearly in German & European enterprise interviews (SAP, Siemens, Allianz, Celonis, Deutsche Bank, AI Startups) by focusing on **4 core engineering pillars** instead of listing every secondary UI feature.

---

## 1. High-Impact CV / Lebenslauf Bullet Points

### English (International Engineering Roles in Germany)
**DocuNorm AI — Privacy-First Regulatory Document Intelligence Platform** (`Python`, `FastAPI`, `Next.js 16`, `PostgreSQL + pgvector`, `Redis`, `Docker`)
- **2-Stage Hybrid RAG with Verifiable Bounding-Box Citations:** Built a FastAPI + `pgvector` pipeline (`PyMuPDF` millimeter coordinate extraction, 1024-dim `BAAI/bge-m3` dense retrieval + Okapi BM25 & Cross-Encoder re-ranking) grounding every compliance answer in exact PDF page highlights; achieved **92.0% Faithfulness** and **0.0% hallucinations** on internal Ragas benchmarks.
- **GDPR / BDSG Pre-Inference Privacy Shield & Multi-Tenancy:** Engineered a zero-dependency PII masking firewall (`privacy.py`) sanitizing German Tax IDs (*Steuer-ID*), IBANs, emails, and `+49` phone numbers prior to vector embedding or Gemini inference, paired with tenant-scoped isolation (`X-Tenant-ID` / PostgreSQL RLS).
- **Real-Time Streaming, Semantic Caching & Observability:** Implemented abortable SSE token streaming (`AbortController` + `request.is_disconnected()`), dual-tier exact SHA-256 + cosine semantic Redis caching, W3C OpenTelemetry trace propagation, Prometheus `/metrics`, multi-stage Docker builds, and CI pipelines (`210+` Pytest checks, TypeScript, ESLint).

### Deutsch (Bewerbungen bei DAX-Konzernen & Mittelstand)
**DocuNorm AI — Datenschutzkonforme KI-Vertragsprüfung & RegTech-Plattform** (`Python`, `FastAPI`, `Next.js`, `PostgreSQL/pgvector`, `Redis`, `Docker`)
- **Hybrid-RAG & revisionssichere Quellenbelege:** Entwicklung einer `FastAPI`-/`pgvector`-Pipeline (`PyMuPDF` Koordinatenextraktion, BM25 + Cross-Encoder Re-Ranking) mit punktgenauer PDF-Markierung und **92,0 % Faithfulness** sowie **0,0 % Halluzinationsrate** im automatisierten Ragas-Benchmark.
- **DSGVO-Privacy-Firewall & Mandantentrennung:** Vorgelagerte, abhängigkeitsfreie Anonymisierung von IBANs, Steuer-IDs, E-Mails und Rufnummern (`privacy.py`) vor dem LLM-Aufruf sowie strikte Mandantenisolation (`X-Tenant-ID` / PostgreSQL Row-Level Security).
- **Produktionsreife KI-Infrastruktur:** Implementierung von abbrechbarem Server-Sent-Events Streaming (`SSE`), zweistufigem semantischem Redis-Cache, OpenTelemetry W3C-Tracing, Prometheus-Metriken sowie Multi-Stage Dockerfiles & GitHub Actions CI (`210+` Pytest-Tests).

---

## 2. The 2-Minute Elevator Pitch (Tech Lead Screening)

> *"In German banking and industrial procurement, teams can't just paste confidential 50-page supplier contracts into ChatGPT due to GDPR and BaFin DORA rules. I built **DocuNorm AI** to solve that safely in four layers:*
> 1. *First, `PyMuPDF` parses PDFs into chunks that preserve exact `[x0, y0, x1, y1]` coordinates and extracts structured ZUGFeRD/SLA tables.*
> 2. *Second, a local privacy firewall masks IBANs, tax IDs, and PII before text ever leaves the perimeter.*
> 3. *Third, we run two-stage retrieval — dense vector search in `pgvector` plus BM25 & Cross-Encoder re-ranking — and stream the compliance answer over SSE with a dual SHA-256 + cosine semantic cache in Redis to avoid redundant LLM calls.*
> 4. *Fourth, every run is traced with W3C OpenTelemetry headers, exposed via Prometheus `/metrics`, and benchmarked with Ragas faithfulness checks — with an air-gapped sovereign fallback so the whole stack runs locally or on Hetzner Falkenstein without hard dependency on external APIs."*

---

## 3. Top 10 German Tech Lead Mock Interview Q&As

### Q1: Why use `pgvector` inside PostgreSQL instead of Pinecone or Qdrant?
**Answer:** Enterprise German clients prioritize minimal data sprawl, ACID transactions, and GDPR compliance. Keeping `Document`, `DocumentChunk` embeddings, and `AuditLog` in a single PostgreSQL 16 instance gives us transactional consistency on document delete/remediation and lets us enforce tenant isolation via PostgreSQL Row-Level Security (`X-Tenant-ID`) without syncing permissions across two separate databases.

### Q2: How do you guarantee the AI doesn't hallucinate legal clauses (*Halluzinationsschutz*)?
**Answer:** Three layers:
1. Retrieval preserves source chunk metadata (`page_number` and bounding box `[x0, y0, x1, y1]`).
2. Cross-Encoder re-ranking filters noise before synthesis so only top statutory matches enter the prompt context window.
3. Our Ragas benchmark (`backend/app/services/ragas_eval_engine.py`) checks sentence claims against retrieved passages to measure **Faithfulness** and flag unsupported claims.

### Q3: Why build a dual-tier exact + semantic Redis cache (`semantic_cache.py`)?
**Answer:** An exact `O(1)` SHA-256 lookup on normalized tenant + document + framework + query answers identical repeat audits in milliseconds at zero token cost. If wording changes slightly (e.g., German paraphrase), the second tier checks cosine similarity (`>= 0.90`) across 1024-dimensional query embeddings to avoid redundant LLM inference, falling back cleanly to an in-memory store when air-gapped.

### Q4: How does SSE cancellation prevent wasted LLM compute?
**Answer:** In `streaming_auditor.py`, the async generator checks `await request.is_disconnected()` at each yielded token. On the React client (`api.ts`), clicking **Stop** aborts the `fetch` via `AbortController`, immediately closing the HTTP stream so the backend stops streaming and logs `aborted=True` to the GDPR audit trail.

### Q5: How do you handle sensitive PII like IBANs or *Steuer-IDs* under BDSG/GDPR?
**Answer:** Before chunks are embedded or sent to Gemini, our local privacy firewall (`privacy.py`) detects and redacts German patterns (IBAN, Steuer-ID, personal identifiers) inside the backend boundary so external LLM providers only see anonymized placeholders.

### Q6: Why add `output: "standalone"` to `next.config.ts` and multi-stage Dockerfiles?
**Answer:** Without `standalone`, a Next.js Docker image copies the entire `node_modules` directory (often >1 GB). With `standalone` + a `node:22-alpine` runner stage (plus non-root `USER`), the image contains only the traced runtime files (`server.js`), speeding up Hetzner deployments and shrinking the attack surface.

### Q7: How does your app handle both online Gemini inference and air-gapped environments?
**Answer:** If `GEMINI_API_KEY` is configured and reachable, inference calls Gemini Flash; when absent or in air-gapped CI/testing environments, a deterministic sovereign fallback engine runs locally so every pipeline, SSE stream, and test suite executes reliably without mocking away business logic.

### Q8: How do you trace an error from the frontend modal through to an audit log entry?
**Answer:** Our HTTP middleware in `backend/app/main.py` parses incoming W3C `traceparent` headers (or generates a trace ID + span ID), binds them to request-scoped `ContextVar`s (`core/tracing.py`), emits response headers (`traceparent`, `X-Trace-ID`, `X-Tenant-ID`), and writes Prometheus counters/histograms partitioned by tenant and endpoint.

### Q9: What would you simplify or refactor next in V2?
**Answer:** Right now we consolidated 14 frontend dialogs behind `GovernanceHubModal.tsx` to keep the workbench clean. In V2 with real bank customers, I would extract the synchronous rule evaluators into tenant-configurable YAML/policy bundles (e.g., OPA / Open Policy Agent) and move heavy PDF OCR/embedding ingestion off request threads onto async Redis/Celery workers.

### Q10: Why did you choose German regulatory domains (`DORA`, `ZUGFeRD 2.3`, `BGB § 305b`)?
**Answer:** Because RAG demos over Wikipedia or generic PDFs are everywhere. Modeling real German requirements—like `DORA Art. 30` exit periods, `ZUGFeRD` XML-vs-PDF invoice reconciliation under `EN 16931`, and `BGB § 305b` precedence rules—shows I understand business constraints, domain data formats, and European compliance engineering.

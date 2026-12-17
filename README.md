# DocuNorm AI (DOCUNORM.DE)

> **Privacy-First German Regulatory Document Intelligence & Contract Audit Platform (`DORA Art. 30`, `BDSG/DSGVO`, `ZUGFeRD 2.3`, `EU AI Act`).**

[![CI](https://github.com/codebynikhita/docunorm-ai/actions/workflows/ci.yml/badge.svg)](https://github.com/codebynikhita/docunorm-ai/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Python](https://img.shields.io/badge/Python-3.12%2B-blue)](https://www.python.org/)
[![Next.js](https://img.shields.io/badge/Next.js-16-black)](https://nextjs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16%20%2B%20pgvector-336791)](https://github.com/pgvector/pgvector)

---

## Architecture: 4 Core Engineering Pillars

DocuNorm AI is built around a clean, sovereign 4-pillar pipeline so every AI audit assertion stays verifiable, privacy-preserving, and fast:

1. **Verifiable PDF & E-Invoice Ingestion:**
   - Parses German contracts with `[x0, y0, x1, y1]` millimeter bounding boxes (`PyMuPDF`), extracts SLA penalty tables, and cross-checks ZUGFeRD 2.3 / Factur-X XML streams against rendered invoices.
2. **Pre-Inference GDPR Privacy Firewall:**
   - Scrubs IBANs, German Tax IDs (*Steuer-ID*), phone numbers, and entity names before embedding or external LLM inference, with multi-tenant Row-Level Security (`X-Tenant-ID`).
3. **2-Stage Hybrid Retrieval & Streaming AI Audit:**
   - Combines `pgvector` dense search (`BAAI/bge-m3` 1024-dim) with Okapi BM25 & Cross-Encoder re-ranking (`BAAI/bge-reranker-large`), streams answers over Server-Sent Events (`AbortController` cancellation), and deduplicates repeat queries via a dual exact/semantic Redis cache.
4. **Production Observability & Quality Evaluation:**
   - Exposes `/metrics` (Prometheus), propagates W3C Trace Context (`traceparent` / `X-Trace-ID`), evaluates faithfulness via Ragas benchmarks, and organizes specialized RegTech auditors inside a unified **RegTech Suites Hub (`GovernanceHubModal`)**.

---

## Project Layout

```
docunorm-ai/
├── backend/
│   ├── Dockerfile                 # Multi-stage Python 3.12 slim production image
│   ├── app/
│   │   ├── api/v1/endpoints/      # FastAPI REST & SSE endpoints
│   │   ├── core/                  # Settings, DB/pgvector, tenant RLS, metrics, W3C tracing
│   │   ├── models/                # SQLAlchemy ORM models
│   │   ├── schemas/               # Pydantic v2 validation schemas
│   │   └── services/              # Parser, Privacy Firewall, Hybrid RAG, Streaming Auditor, Exporters
│   └── tests/                     # 213+ Pytest unit & integration tests
├── frontend/
│   ├── Dockerfile                 # Multi-stage Node 22 standalone Next.js image
│   └── src/
│       ├── app/                   # Bauhaus / Cyber-Noir / Blueprint themes & workbench
│       ├── components/            # DocumentViewer, AuditorPanel, GovernanceHubModal, CommandPalette
│       └── lib/api.ts             # Typed REST & SSE fetch client
├── docs/
│   ├── ci-workflow.yml            # Ready-to-enable GitHub Actions CI template (copy to .github/workflows/)
│   ├── DEPLOYMENT_HETZNER_VERCEL.md
│   ├── INTERVIEW_AND_CV_PLAYBOOK.md
│   └── 3_MONTH_APPRENTICESHIP_ROADMAP.md
├── docker-compose.yml             # Local Postgres (pgvector) + Redis dev services
└── docker-compose.prod.yml        # Full-stack sovereign production orchestration
```

---

## Quickstart

### 1. Local Development
```bash
cp .env.example .env
docker compose up -d

# Backend
cd backend && python3 -m venv .venv && source .venv/bin/activate
pip install -e ".[dev]"
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload

# Frontend (separate terminal)
cd frontend && npm ci && npm run dev
```
- Frontend Workbench: `http://localhost:3000`
- Swagger API Docs: `http://127.0.0.1:8000/docs`
- Liveness / Health / Metrics: `/livez`, `/health`, `/metrics`

### 2. Full-Stack Production Containers
See [docs/DEPLOYMENT_HETZNER_VERCEL.md](docs/DEPLOYMENT_HETZNER_VERCEL.md) for Hetzner Falkenstein (`fsn1`) + Vercel deployment instructions:
```bash
docker compose -f docker-compose.prod.yml up -d --build
```

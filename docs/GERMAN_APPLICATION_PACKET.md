# Sovereign RegTech DACH Application Packet & Mock Interview Rubric

> **DocuNorm AI — German/EU AI & Backend Engineering Portfolio (Month 3 · Days 69–70)**
> Target Roles: *Working Student / Junior AI Systems Engineer / Backend Python & RegTech Engineer (Munich, Berlin, Frankfurt, Walldorf)*

---

## 1. Target Company Shortlist & Positioning Matrix

| Tier | Target Companies | Primary Location | Core Regulatory / Tech Overlap | DocuNorm AI Talking Point |
| :--- | :--- | :--- | :--- | :--- |
| **Enterprise ERP & Industrial AI** | SAP SE, Siemens AG (Foundational AI / Digital Industries) | Walldorf / Munich | BTP / Sovereign Cloud, EU AI Act high-risk governance, deterministic audit trails | Hybrid BM25+Vector RAG, EU AI Act Art. 14 human oversight, zero-trust RLS tenant isolation |
| **FinTech & InsurTech (BaFin)** | Allianz Technology, Munich Re, N26, Trade Republic, Deutsche Börse | Munich / Berlin / Frankfurt | BaFin MaRisk, DORA Art. 30 ICT risk, KWG §25b outsourcing, GDPR PII redaction | Zero-dependency GDPR PII firewall, BaFin compliance telemetry headers, sliding-window rate limiter |
| **German AI & Process Mining Scale-ups** | Celonis, Aleph Alpha, DeepL, Helsing, Parloa, Personio | Munich / Heidelberg / Cologne / Berlin | Sovereign EU hosting (`eu-central-1`), high-throughput async Python (`FastAPI`), OpenTelemetry observability | Async ingestion pipeline, W3C `traceparent` spans, RAGAS CI evaluation gates, Cross-Encoder reranking |

---

## 2. German Cover Letter Template (*Anschreiben*)

```text
[Vorname Nachname]
[Straße Hausnummer] · [PLZ Ort]
[E-Mail] · [Telefon] · GitHub: [Link] · LinkedIn: [Link]

[Unternehmen]
[Ansprechpartner:in / Recruiting Team]
[Adresse]

[Ort], den [TT.MM.JJJJ]

Bewerbung als [Werkstudent / Junior AI & Backend Engineer (m/w/d)] – Bereich [Team/Abteilung]

Sehr geehrte(r) [Frau/Herr Nachname / Damen und Herren],

regulierte Branchen in der DACH-Region stehen vor einer zentralen Herausforderung: Generative KI muss nicht nur präzise antworten, sondern auch den strengen Anforderungen von DSGVO, BaFin (MaRisk/DORA) und dem EU AI Act nachweisbar standhalten. Genau an dieser Schnittstelle habe ich in den letzten Monaten „DocuNorm AI“ entwickelt – eine souveräne Compliance- und RAG-Plattform mit strikter Mandantentrennung.

Im Backend setze ich auf Python 3.12, FastAPI und PostgreSQL mit Row-Level Security (RLS) sowie Redis-gestützte Asynchronverarbeitung. Um Halluzinationen und Compliance-Risiken messbar zu reduzieren, kombiniert die Architektur ein hybrides Retrieval-System (BM25 + pgvector) mit Cross-Encoder-Reranking, einer DSGVO-PII-Firewall vor externen LLM-Aufrufen und automatisierten RAGAS-Qualitätsgates. Zudem sind W3C-Trace-Context-Header, Prometheus-Metriken (`/metrics`), OWASP-Security-Header und ein mandantenbezogenes Sliding-Window-Rate-Limiting vollständig in die Produktionspipeline integriert.

Was mich besonders reizt, bei [Unternehmen] einzusteigen, ist die Möglichkeit, diese Erfahrungen in produktiven Systemen im europäischen Enterprise-Umfeld einzubringen und gemeinsam mit Ihrem Engineering-Team skalierbare, auditierbare KI-Workflows weiterzuentwickeln. Dank strukturierter Testabdeckung (über 210 automatisierte Pytest-Tests, Ruff-Linting, TypeScript-Strict-Mode) arbeite ich sauber, testgetrieben und dokumentationssicher – sowohl auf Englisch als auch im deutschen Arbeitsalltag.

Über die Gelegenheit zu einem persönlichen Gespräch und einer kurzen Live-Demonstration der Architektur freue ich mich sehr.

Mit freundlichen Grüßen

[Vorname Nachname]
```

---

## 3. English Cover Letter Template (International Munich / Berlin Hubs)

```text
Subject: Application for [AI Systems / Backend Engineer (Python, FastAPI, RAG)] – [Your Name]

Dear [Hiring Manager / Engineering Recruiting Team],

I am writing to apply for the [Role Title] position at [Company]. Over the past three months, I architected and shipped **DocuNorm AI**, an EU-sovereign, multi-tenant Regulatory Tech (RegTech) platform built with **FastAPI, PostgreSQL (Row-Level Security), Redis, Next.js (TypeScript), and Gemini 2.0 Flash**, engineered specifically for BaFin DORA and EU AI Act compliance workflows.

Key engineering highlights directly relevant to [Company]:
- **Deterministic RAG & Evaluation:** Built a Hybrid Search pipeline (BM25 + dense vector embeddings + Cross-Encoder reranking) guarded by a pre-LLM GDPR PII masking firewall (`IBAN`, `Steuer-ID`, email, phone) and automated RAGAS regression gates.
- **Production Hardening & Observability:** Implemented W3C `traceparent` distributed tracing, Prometheus metrics, OWASP HTTP security headers, tenant-isolated sliding-window rate limiting, and non-root multi-stage Docker deployments with automated PostgreSQL/storage backup verification.
- **Quality Discipline:** Maintained 215+ passing automated backend tests, strict Ruff formatting, and zero-error TypeScript / ESLint / Next.js production builds.

I would welcome the opportunity to discuss how my hands-on experience in reliable Python backends, EU data sovereignty, and applied LLM evaluation can contribute to [Company]'s engineering roadmap.

Best regards,
[Your Name]
[GitHub / Portfolio / LinkedIn]
```

---

## 4. 45-Minute German Tech Lead Mock Interview & Scoring Rubric

### Structure (45 Minutes Total)
1. **00:00 – 07:00 | Architectural Elevator Pitch (7 min):** Explain DocuNorm AI end-to-end without slides, focusing on why DACH enterprises reject naive ChatGPT wrappers.
2. **07:00 – 22:00 | Deep-Dive System Design (15 min):**
   - *Q1:* How do you enforce multi-tenant isolation in Postgres even if an ORM query forgets a `WHERE tenant_id = ...` filter? *(Expected: Postgres RLS `SET LOCAL app.current_tenant_id`, connection-pool reset hygiene, middleware `ContextVar` + header propagation.)*
   - *Q2:* How does your pipeline prevent sensitive German PII (IBAN, Steuer-ID) from leaking to external LLM APIs? *(Expected: Pre-LLM `PrivacyFirewallService` regex masking with reversible placeholder tokens before outbound model calls.)*
   - *Q3:* How do you verify that RAG retrieval quality doesn't silently degrade after prompt or chunking changes? *(Expected: RAGAS evaluation harness checking faithfulness/answer relevancy + Cross-Encoder reranking scores.)*
3. **22:00 – 35:00 | Production Hardening & Debugging Scenario (13 min):**
   - *Scenario:* Latency spikes on `/api/v1/rerank` and one noisy tenant floods the API. Walk through detection (`/metrics`, `X-Trace-ID`, `X-Response-Time-Ms`), mitigation (`SlidingWindowRateLimiter` returning `429` + `Retry-After` scoped per tenant/IP without blocking `/livez`), and recovery (`backup_sovereign_node.sh` SHA-256 verification).
4. **35:00 – 45:00 | Behavioral & Engineering Judgment (10 min):**
   - *Q4 (Product Simplicity):* Tell me about a time you realized a system or UI was getting over-engineered. How did you course-correct? *(Reference simplifying DocuNorm's 8-tab RegTech sprawl down to the core upload → audit → compliance trace workflow.)*
   - *Q5 (Candidate Questions):* Ask 2 sharp questions about their deployment topology (EU-central sovereignty, CI/CD release gates, on-call/SLO ownership).

### Scoring Matrix (1 = Weak, 5 = Hire / Strong Hire)

| Dimension | Weight | 3 (Acceptable) | 5 (Strong Hire Benchmark) |
| :--- | :---: | :--- | :--- |
| **Multi-Tenant & Security Depth** | 25% | Knows JWT + CORS | Explains RLS policies, OWASP headers, PII masking before LLM, and PBKDF2/JWT trade-offs |
| **Applied RAG & Eval Rigor** | 25% | Describes vector search | Justifies Hybrid BM25+Vector, Cross-Encoder rerank, and measurable RAGAS baselines |
| **Operational Reliability** | 25% | Mentions logs & Docker | Traces W3C `traceparent` + Prometheus counters, isolates noisy-neighbor 429s, verifies P95/P99 latency |
| **Communication & Pragmatism** | 25% | Clear explanation | Concise, non-defensive about trade-offs (e.g. regex firewall vs NLP model memory cost, UI simplification) |

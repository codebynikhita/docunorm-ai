# DocuNorm AI — 5-Minute Live Interview Demo Walkthrough

> Use this exact sequence during German Tech Lead / Hiring Manager demos so the flow stays focused, impressive, and easy to follow.

---

## Pre-Demo Check (30 Seconds Before Screen Share)
Run the preflight check:
```bash
cd backend && .venv/bin/python scripts/verify_production_stack.py
```
Ensure backend (`http://localhost:8000`) and frontend (`http://localhost:3000`) are running, with `Siemens_Master_IKT_Vertrag_2026.pdf` ready to upload.

---

## Step-by-Step 5-Minute Flow

### 0:00 – 1:00 | Architecture & Sovereign Ingestion
- Open the portal and sign in (or click Demo login).
- Upload `Siemens_Master_IKT_Vertrag_2026.pdf` in the **Dual-Workbench**.
- Point out **Pillar 1 & 2**:
  - *"PyMuPDF extracts each paragraph along with `[x0, y0, x1, y1]` millimeter coordinates."*
  - *"Before embeddings or LLM inference run, `privacy.py` masks German IBANs, Steuer-IDs, emails, and `+49` phone numbers locally."*

### 1:00 – 2:15 | Cross-Lingual Dual-View & Bounding-Box Citations
- Toggle `[ ⚖️ Dual-View ]` (original German PDF beside English translation dossier).
- Click a sentence or run a DORA Art. 30 query in **AuditorPanel**:
  - Point out **Pillar 3**: *"Two-stage retrieval (dense vectors + BM25 & Cross-Encoder re-ranking) grounds the response in exact citations. Clicking a citation highlights the exact box on the original PDF page."*

### 2:15 – 3:15 | Abortable SSE Streaming & Semantic Cache
- Submit a new DORA exit question to show **live SSE token streaming**, and optionally click **`Stopp`** mid-stream to show `AbortController` + `request.is_disconnected()` saving tokens.
- Run the exact or paraphrased query a second time to show the **`Cache Exakt` / `Cache Semantisch`** telemetry badge saving latency and LLM cost.

### 3:15 – 4:15 | RegTech Suites Hub (`GovernanceHubModal`) & Observability
- Click **`RegTech Suites`** in the clean top header.
- Open **Ragas & TruLens Evaluation** to show quantitative metrics (**92.0% Faithfulness / 0.0% Hallucination Rate**) and **Prometheus & OpenTelemetry** to show W3C Trace-IDs (`traceparent`).

### 4:15 – 5:00 | DIN Compliance Certificate & Deployment Close
- Click **Certificate** to show the DIN 66399 / DIN 5008 audit report export with cryptographic SHA-256 seal.
- Close by summarizing `docker-compose.prod.yml` and the Falkenstein (`fsn1`) + Vercel deployment blueprint (`docs/DEPLOYMENT_HETZNER_VERCEL.md`).

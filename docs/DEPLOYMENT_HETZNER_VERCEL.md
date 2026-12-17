# Deployment Guide: Hetzner Sovereign Cloud (Falkenstein) & Vercel

DocuNorm AI is architected for EU data sovereignty (`DSGVO Art. 44 ff.` / `BSI C5`). The recommended production topology runs the FastAPI backend, PostgreSQL (`pgvector`), and Redis inside Germany on **Hetzner Cloud (Falkenstein `fsn1` or Nuremberg `nbg1`)**, with the Next.js frontend optionally hosted either alongside it via Docker Compose or globally on **Vercel Edge** pointing to your EU API origin.

---

## Option A: Full-Stack Sovereign Deployment on Hetzner Cloud (Germany)

### 1. Provision Hetzner Server (`cx32` / `cx42`, Falkenstein `fsn1`)
- Image: Ubuntu 24.04 LTS
- Firewall inbound ports: `22` (SSH), `80` (HTTP redirect), `443` (HTTPS TLS)

### 2. Configure Production Environment
```bash
git clone https://github.com/codebynikhita/docunorm-ai.git
cd docunorm-ai
cp .env.example .env
```

Update `.env` with strong production secrets:
- `APP_ENV=production`
- `DEBUG=False`
- `SECRET_KEY=<generate with openssl rand -hex 32>`
- `POSTGRES_PASSWORD=<strong password>`
- `BACKEND_CORS_ORIGINS=["https://app.docunorm.de"]`
- `NEXT_PUBLIC_API_URL=https://api.docunorm.de`
- `GEMINI_API_KEY=<optional; local fallback remains active if blank>`

### 3. Boot Containers with `docker-compose.prod.yml`
```bash
docker compose -f docker-compose.prod.yml up -d --build
```

Verify health & liveness probes:
```bash
curl -f http://localhost:8000/livez
curl -f http://localhost:8000/health
curl -f http://localhost:8000/metrics
```

### 4. TLS Termination with Caddy (Reverse Proxy)
Create `/etc/caddy/Caddyfile`:
```caddyfile
api.docunorm.de {
    reverse_proxy localhost:8000
}

app.docunorm.de {
    reverse_proxy localhost:3000
}
```
Reload Caddy (`systemctl reload caddy`) for automatic Let's Encrypt HTTPS certificates.

---

## Option B: Frontend on Vercel + Backend on Hetzner (Split Topology)
1. Deploy the `backend/` + `postgres` + `redis` services on Hetzner (`api.docunorm.de`).
2. Import the GitHub repository in Vercel and set:
   - **Root Directory:** `frontend`
   - **Environment Variable:** `NEXT_PUBLIC_API_URL=https://api.docunorm.de`
3. Add your Vercel deployment domain (e.g., `https://docunorm-ai.vercel.app`) to `BACKEND_CORS_ORIGINS` in the Hetzner `.env` and restart `backend`:
```bash
docker compose -f docker-compose.prod.yml up -d --force-recreate backend
```

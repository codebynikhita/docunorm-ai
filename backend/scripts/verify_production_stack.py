"""
DocuNorm AI — Day 62: Production Stack Preflight & Packaging Verification CLI.
Validates Dockerfiles, Compose orchestration, .env.example variable alignment,
FastAPI OpenAPI contract integrity, and Ragas Faithfulness thresholds.
"""

import json
import sys
from pathlib import Path


def run_preflight() -> dict:
    backend_dir = Path(__file__).resolve().parent.parent
    repo_root = backend_dir.parent
    if str(backend_dir) not in sys.path:
        sys.path.insert(0, str(backend_dir))

    from fastapi.testclient import TestClient

    from app.main import app
    from app.services.ragas_eval_engine import ragas_eval_engine

    required_files = [
        repo_root / "backend" / "Dockerfile",
        repo_root / "backend" / ".dockerignore",
        repo_root / "frontend" / "Dockerfile",
        repo_root / "frontend" / ".dockerignore",
        repo_root / "docker-compose.prod.yml",
        repo_root / ".env.example",
        repo_root / "docs" / "DEPLOYMENT_HETZNER_VERCEL.md",
        repo_root / "docs" / "INTERVIEW_AND_CV_PLAYBOOK.md",
    ]
    missing = [str(p) for p in required_files if not p.exists()]

    env_example = (repo_root / ".env.example").read_text(encoding="utf-8")
    env_keys_ok = all(
        key in env_example
        for key in ["NEXT_PUBLIC_API_URL=", "BACKEND_CORS_ORIGINS=", "POSTGRES_HOST=", "REDIS_HOST="]
    )

    client = TestClient(app)
    livez_ok = client.get("/livez").status_code == 200
    openapi_resp = client.get("/openapi.json")
    openapi_paths = len(openapi_resp.json().get("paths", {})) if openapi_resp.status_code == 200 else 0

    ragas_report = ragas_eval_engine.evaluate_benchmark()

    result = {
        "preflight_passed": len(missing) == 0 and env_keys_ok and livez_ok and ragas_report.passed_enterprise_quality_gate,
        "missing_files": missing,
        "env_keys_aligned": env_keys_ok,
        "livez_healthy": livez_ok,
        "openapi_endpoint_count": openapi_paths,
        "ragas_faithfulness": ragas_report.mean_faithfulness,
        "ragas_hallucination_rate_pct": ragas_report.hallucination_rate_pct,
    }
    return result


if __name__ == "__main__":
    report = run_preflight()
    print(json.dumps(report, indent=2))
    if not report["preflight_passed"]:
        sys.exit(1)

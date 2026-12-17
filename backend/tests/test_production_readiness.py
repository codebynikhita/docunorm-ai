"""
DocuNorm AI — Month 3 Production Readiness Test Suite.
Validates liveness probe (/livez), OpenAPI contract generation, CORS origins,
W3C Trace Context response headers, and Prometheus /metrics exposition.
"""

from fastapi.testclient import TestClient

from app.core.tenant import SIEMENS_TENANT_ID
from app.main import app


def test_liveness_and_root_probes():
    client = TestClient(app)

    livez = client.get("/livez")
    assert livez.status_code == 200
    assert livez.json() == {"status": "alive", "service": "docunorm-api"}

    root = client.get("/")
    assert root.status_code == 200
    assert root.json()["health"] == "/health"


def test_cors_and_w3c_telemetry_headers():
    client = TestClient(app)

    resp = client.get(
        "/livez",
        headers={
            "Origin": "http://localhost:3000",
            "X-Tenant-ID": "siemens-ag",
        },
    )
    assert resp.status_code == 200
    assert resp.headers.get("access-control-allow-origin") == "http://localhost:3000"
    assert "traceparent" in resp.headers
    assert "x-trace-id" in resp.headers
    assert resp.headers.get("x-tenant-id") == str(SIEMENS_TENANT_ID)


def test_prometheus_metrics_and_openapi_contract():
    client = TestClient(app)

    metrics = client.get("/metrics")
    assert metrics.status_code == 200
    assert "docunorm_http_requests_total" in metrics.text

    schema = client.get("/openapi.json")
    assert schema.status_code == 200
    payload = schema.json()
    assert payload["info"]["title"] == "DocuNorm AI API"
    assert "/api/v1/documents/upload" in payload["paths"]
    assert "/api/v1/eval/ragas/run" in payload["paths"]

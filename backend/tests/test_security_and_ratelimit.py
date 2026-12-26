"""
DocuNorm AI — Days 64-68: Security Headers, Sliding-Window Rate Limiter & Auth Crypto Tests.
Verifies OWASP HTTP security headers, tenant-isolated 429 enforcement, probe exemptions,
PBKDF2 password hashing, and HMAC-SHA256 JWT token lifecycle.
"""

from fastapi.testclient import TestClient

from app import main as main_module
from app.core.rate_limiter import SlidingWindowRateLimiter, rate_limiter
from app.core.security import (
    create_access_token,
    decode_access_token,
    hash_password,
    verify_password,
)


def test_owasp_security_headers_on_livez_and_telemetry(monkeypatch) -> None:
    rate_limiter.reset()
    monkeypatch.setattr(main_module.settings, "APP_ENV", "production")

    with TestClient(main_module.app) as client:
        for path in ("/livez", "/api/v1/telemetry"):
            resp = client.get(path)
            assert resp.status_code == 200
            assert resp.headers.get("X-Content-Type-Options") == "nosniff"
            assert resp.headers.get("X-Frame-Options") == "DENY"
            assert resp.headers.get("Referrer-Policy") == "strict-origin-when-cross-origin"
            assert (
                resp.headers.get("Permissions-Policy")
                == "geolocation=(), microphone=(), camera=()"
            )
            assert (
                resp.headers.get("Strict-Transport-Security")
                == "max-age=63072000; includeSubDomains"
            )
            assert resp.headers.get("X-Sovereign-Region") == "eu-central-1-fra (Germany)"


def test_hsts_omitted_outside_production(monkeypatch) -> None:
    rate_limiter.reset()
    monkeypatch.setattr(main_module.settings, "APP_ENV", "development")

    with TestClient(main_module.app) as client:
        resp = client.get("/livez")
        assert resp.status_code == 200
        assert "Strict-Transport-Security" not in resp.headers
        assert resp.headers.get("X-Content-Type-Options") == "nosniff"


def test_sliding_window_rate_limiter_unit_behavior() -> None:
    limiter = SlidingWindowRateLimiter(window_seconds=60)

    allowed_1, rem_1, retry_1 = limiter.check("tenant-a:10.0.0.1", 2)
    allowed_2, rem_2, retry_2 = limiter.check("tenant-a:10.0.0.1", 2)
    allowed_3, rem_3, retry_3 = limiter.check("tenant-a:10.0.0.1", 2)

    assert (allowed_1, rem_1, retry_1) == (True, 1, 0)
    assert (allowed_2, rem_2, retry_2) == (True, 0, 0)
    assert allowed_3 is False
    assert rem_3 == 0
    assert 1 <= retry_3 <= 60

    # Isolated key remains unaffected
    allowed_other, rem_other, _ = limiter.check("tenant-b:10.0.0.1", 2)
    assert (allowed_other, rem_other) == (True, 1)


def test_api_rate_limit_429_tenant_isolation_and_probe_exemption(monkeypatch) -> None:
    rate_limiter.reset()
    monkeypatch.setattr(main_module.settings, "RATE_LIMIT_ENABLED", True)
    monkeypatch.setattr(main_module.settings, "RATE_LIMIT_RPM", 2)

    with TestClient(main_module.app) as client:
        # First 2 calls succeed for Siemens tenant
        r1 = client.get("/api/v1/telemetry", headers={"X-Tenant-ID": "siemens-ag"})
        r2 = client.get("/api/v1/telemetry", headers={"X-Tenant-ID": "siemens-ag"})
        assert r1.status_code == 200
        assert r1.headers.get("X-RateLimit-Limit") == "2"
        assert r1.headers.get("X-RateLimit-Remaining") == "1"
        assert r2.status_code == 200
        assert r2.headers.get("X-RateLimit-Remaining") == "0"

        # Third call triggers HTTP 429 with OWASP & Retry-After headers
        r3 = client.get("/api/v1/telemetry", headers={"X-Tenant-ID": "siemens-ag"})
        assert r3.status_code == 429
        body = r3.json()
        assert body["detail"] == "Rate limit exceeded"
        assert body["retry_after_seconds"] >= 1
        assert int(r3.headers["Retry-After"]) >= 1
        assert r3.headers.get("X-RateLimit-Remaining") == "0"
        assert r3.headers.get("X-Content-Type-Options") == "nosniff"
        assert r3.headers.get("X-Frame-Options") == "DENY"

        # Different tenant is isolated and still allowed
        other_tenant = client.get("/api/v1/telemetry", headers={"X-Tenant-ID": "allianz-se"})
        assert other_tenant.status_code == 200
        assert other_tenant.headers.get("X-RateLimit-Remaining") == "1"

        # Exempt health & metrics paths are never rate-limited
        for _ in range(5):
            assert client.get("/livez", headers={"X-Tenant-ID": "siemens-ag"}).status_code == 200
            assert client.get("/metrics", headers={"X-Tenant-ID": "siemens-ag"}).status_code == 200

    rate_limiter.reset()


def test_pbkdf2_password_and_jwt_lifecycle() -> None:
    secret_pw = "Sovereign-DORA-Pass!2026"
    digest = hash_password(secret_pw)
    salt_hex, key_hex = digest.split(":")
    assert len(salt_hex) == 32
    assert len(key_hex) == 64
    assert hash_password(secret_pw) != digest  # Random per-password salt
    assert verify_password(secret_pw, digest) is True
    assert verify_password("Wrong-Password", digest) is False
    assert verify_password(secret_pw, "malformed-hash") is False

    token = create_access_token({"sub": "auditor@siemens.de", "role": "compliance_officer"})
    claims = decode_access_token(token)
    assert claims is not None
    assert claims["sub"] == "auditor@siemens.de"
    assert claims["role"] == "compliance_officer"

    # Tampered signature rejected
    header, payload, signature = token.split(".")
    tampered_sig = ("A" if signature[0] != "A" else "B") + signature[1:]
    assert decode_access_token(f"{header}.{payload}.{tampered_sig}") is None

    # Expired token rejected
    expired_token = create_access_token({"sub": "expired@siemens.de"}, expires_delta_seconds=-5)
    assert decode_access_token(expired_token) is None

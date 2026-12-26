"""
DocuNorm AI — Days 67-68: Async HTTP Load & Latency Benchmark CLI.
Measures concurrent P50/P95/P99 latency across sovereign health, Prometheus
metrics, RAGAS evaluation retrieval, and Cross-Encoder reranking endpoints.
"""

import asyncio
import json
import statistics
import sys
import time
from pathlib import Path
from typing import Any

import httpx


def _percentile(sorted_values: list[float], pct: float) -> float:
    if not sorted_values:
        return 0.0
    if len(sorted_values) == 1:
        return sorted_values[0]
    idx = (pct / 100.0) * (len(sorted_values) - 1)
    lower = int(idx)
    upper = min(lower + 1, len(sorted_values) - 1)
    weight = idx - lower
    return sorted_values[lower] * (1.0 - weight) + sorted_values[upper] * weight


async def _benchmark_route(
    client: httpx.AsyncClient,
    name: str,
    method: str,
    url: str,
    iterations: int,
    concurrency: int,
    payload: dict[str, Any] | None = None,
) -> dict[str, Any]:
    semaphore = asyncio.Semaphore(concurrency)
    latencies_ms: list[float] = []
    errors = 0

    # Warm-up call so first-request initialization is excluded from percentiles
    warm_resp = await client.request(method, url, json=payload)
    if warm_resp.status_code >= 400:
        errors += 1

    async def _one_call() -> None:
        nonlocal errors
        async with semaphore:
            t0 = time.perf_counter()
            resp = await client.request(method, url, json=payload)
            elapsed_ms = (time.perf_counter() - t0) * 1000.0
            latencies_ms.append(elapsed_ms)
            if resp.status_code >= 400:
                errors += 1

    wall_start = time.perf_counter()
    await asyncio.gather(*[_one_call() for _ in range(iterations)])
    wall_sec = max(time.perf_counter() - wall_start, 1e-6)

    sorted_ms = sorted(latencies_ms)
    return {
        "route": name,
        "method": method,
        "url": url,
        "requests": iterations,
        "concurrency": concurrency,
        "errors": errors,
        "rps": round(iterations / wall_sec, 1),
        "min_ms": round(sorted_ms[0], 3),
        "mean_ms": round(statistics.mean(sorted_ms), 3),
        "p50_ms": round(_percentile(sorted_ms, 50.0), 3),
        "p95_ms": round(_percentile(sorted_ms, 95.0), 3),
        "p99_ms": round(_percentile(sorted_ms, 99.0), 3),
        "max_ms": round(sorted_ms[-1], 3),
    }


async def run_benchmark(iterations: int = 30, concurrency: int = 6) -> dict[str, Any]:
    backend_dir = Path(__file__).resolve().parent.parent
    if str(backend_dir) not in sys.path:
        sys.path.insert(0, str(backend_dir))

    from app.core.rate_limiter import rate_limiter
    from app.main import app

    rate_limiter.reset()
    rerank_payload = {
        "query": "DORA Art. 30 ICT third-party risk outsourcing KWG 25b",
        "documents": [
            "DORA Article 30 mandates clear contractual termination and audit rights for ICT providers.",
            "Section 25b KWG governs material outsourcing risk management for German banks.",
            "Standard travel reimbursement guidelines for internal Munich workshops.",
        ],
        "top_k": 2,
        "boost_legal_terms": True,
    }

    async with httpx.AsyncClient(
        transport=httpx.ASGITransport(app=app),
        base_url="http://benchmark.local",
        headers={"X-Tenant-ID": "siemens-ag"},
    ) as client:
        results = [
            await _benchmark_route(client, "liveness", "GET", "/livez", iterations, concurrency),
            await _benchmark_route(client, "metrics", "GET", "/metrics", iterations, concurrency),
            await _benchmark_route(
                client, "ragas_latest", "GET", "/api/v1/eval/ragas/latest", iterations, concurrency
            ),
            await _benchmark_route(
                client,
                "rerank_cross_encoder",
                "POST",
                "/api/v1/rerank",
                iterations,
                concurrency,
                payload=rerank_payload,
            ),
        ]

    rate_limiter.reset()
    total_errors = sum(r["errors"] for r in results)
    return {
        "benchmark_passed": total_errors == 0,
        "iterations_per_route": iterations,
        "concurrency": concurrency,
        "total_requests": len(results) * iterations,
        "total_errors": total_errors,
        "routes": results,
    }


if __name__ == "__main__":
    summary = asyncio.run(run_benchmark())
    print(json.dumps(summary, indent=2))
    if not summary["benchmark_passed"]:
        sys.exit(1)

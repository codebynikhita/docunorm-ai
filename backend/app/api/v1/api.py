from fastapi import APIRouter

from app.api.v1.endpoints import (
    auth,
    benchmark,
    bsi_c5,
    cache,
    collision,
    crypto_governance,
    documents,
    dora_register,
    eu_ai_act,
    finops_sla,
    hierarchy_graph,
    horizon,
    incident_triage,
    metrics,
    negotiation_sim,
    ocr,
    portfolio,
    ragas_eval,
    rerank,
    tenants,
    tlpt_auditor,
    zugferd,
)

api_router = APIRouter(prefix="/api/v1")
api_router.include_router(auth.router)
api_router.include_router(benchmark.router, prefix="/benchmark", tags=["Hardening Benchmark"])
api_router.include_router(bsi_c5.router)
api_router.include_router(cache.router)
api_router.include_router(collision.router)
api_router.include_router(crypto_governance.router)
api_router.include_router(documents.router)
api_router.include_router(dora_register.router)
api_router.include_router(eu_ai_act.router)
api_router.include_router(finops_sla.router)
api_router.include_router(hierarchy_graph.router)
api_router.include_router(horizon.router)
api_router.include_router(incident_triage.router)
api_router.include_router(metrics.router, prefix="/metrics", tags=["Metrics & Observability"])
api_router.include_router(negotiation_sim.router)
api_router.include_router(ocr.router)
api_router.include_router(portfolio.router)
api_router.include_router(ragas_eval.router)
api_router.include_router(rerank.router)
api_router.include_router(tenants.router)
api_router.include_router(tlpt_auditor.router)
api_router.include_router(zugferd.router)

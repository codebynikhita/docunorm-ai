"""
DocuNorm AI — Day 49: Week 7 Governance Capstone Integration Test Suite.
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent))

from scripts.run_week7_governance_capstone import run_week7_capstone


def test_week7_governance_capstone_e2e():
    res = run_week7_capstone()

    assert res["all_gates_passed"] is True
    assert res["ragas_faithfulness"] >= 0.90
    assert res["hierarchy_score"] >= 95.0
    assert res["eu_ai_act_score"] >= 90.0
    assert res["incident_severity"] == "MAJOR_CRITICAL"
    assert res["tlpt_score"] >= 90.0
    assert res["crypto_sovereignty_score"] >= 90.0
    assert len(res["master_seal"]) == 64

    pdf_file = Path(res["master_pdf_path"])
    assert pdf_file.exists()
    assert pdf_file.read_bytes().startswith(b"%PDF-")

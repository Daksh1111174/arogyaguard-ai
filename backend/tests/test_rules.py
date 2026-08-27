import pytest
from app.models.models import Claim, Patient, Policy, Provider
from app.rules.rules_engine import RulesEngine


def test_rule_1_policy_expired():
    patient = Patient(patient_id="P1", age=30, gender="Male", city="Mumbai", occupation_category="IT")
    policy = Policy(
        policy_id="POL1", patient_id="P1", policy_type="Individual",
        coverage_amount=500000.0, premium=12000.0, deductible=5000.0,
        policy_start_date="2025-01-01", policy_end_date="2025-12-31",
        hospitalization_limit=400000.0, room_rent_limit=10000.0, claim_limit=450000.0
    )
    provider = Provider(provider_id="PRV1", hospital_name="Apollo", city="Mumbai", hospital_type="General", specialization="Cardiology")
    
    # Expired claim date
    claim = Claim(
        claim_id="C1", patient_id="P1", policy_id="POL1", provider_id="PRV1",
        admission_date="2026-02-01", discharge_date="2026-02-04",
        diagnosis="CAD", treatment="Stenting", procedure="Coronary Angioplasty",
        claim_amount=150000.0, submission_date="2026-02-05"
    )

    results = RulesEngine.evaluate_claim(claim, patient, policy, provider, [])
    r1 = next(r for r in results if r["rule_id"] == "R001")
    assert r1["triggered"] is True
    assert "after policy expiration" in r1["explanation"]


def test_rule_4_high_claim_amount():
    patient = Patient(patient_id="P1", age=30, gender="Male", city="Delhi", occupation_category="Teacher")
    policy = Policy(
        policy_id="POL1", patient_id="P1", policy_type="Individual",
        coverage_amount=500000.0, premium=12000.0, deductible=5000.0,
        policy_start_date="2025-01-01", policy_end_date="2026-12-31",
        hospitalization_limit=400000.0, room_rent_limit=10000.0, claim_limit=450000.0
    )
    provider = Provider(provider_id="PRV1", hospital_name="Fortis", city="Delhi", hospital_type="General", specialization="Orthopedics")

    # High amount claim (3x procedure average of 85,000)
    claim = Claim(
        claim_id="C2", patient_id="P1", policy_id="POL1", provider_id="PRV1",
        admission_date="2025-05-10", discharge_date="2025-05-12",
        diagnosis="Knee Pain", treatment="Surgery", procedure="Total Knee Replacement",
        claim_amount=350000.0, submission_date="2025-05-14"
    )

    results = RulesEngine.evaluate_claim(claim, patient, policy, provider, [], procedure_avg_amount=85000.0)
    r4 = next(r for r in results if r["rule_id"] == "R004")
    assert r4["triggered"] is True
    assert r4["severity"] in ["HIGH", "CRITICAL"]

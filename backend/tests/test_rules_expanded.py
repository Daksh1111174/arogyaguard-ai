import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.core.database import init_db, SessionLocal
from app.services.synthetic_data import generate_synthetic_data
from app.rules.rules_engine import RulesEngine
from app.models.models import Claim, Patient, Policy, Provider

@pytest.fixture
def client():
    with TestClient(app) as c:
        yield c


def test_rules_engine_evaluates_all_8_rules():
    db = SessionLocal()
    claim = db.query(Claim).first()
    patient = db.query(Patient).filter(Patient.patient_id == claim.patient_id).first()
    policy = db.query(Policy).filter(Policy.policy_id == claim.policy_id).first()
    provider = db.query(Provider).filter(Provider.provider_id == claim.provider_id).first()
    history = db.query(Claim).filter(Claim.patient_id == claim.patient_id).all()
    db.close()

    results = RulesEngine.evaluate_claim(claim, patient, policy, provider, history)
    assert len(results) == 8
    rule_ids = [r["rule_id"] for r in results]
    assert rule_ids == ["R001", "R002", "R003", "R004", "R005", "R006", "R007", "R008"]


def test_get_rules_api_endpoint(client):
    response = client.get("/api/rules")
    assert response.status_code == 200
    rules = response.json()
    assert len(rules) >= 8
    r001 = next(r for r in rules if r["rule_id"] == "R001")
    assert r001["category"] == "POLICY"
    assert "is_active" in r001


def test_update_rule_api_endpoint(client):
    # Deactivate R004
    response = client.put("/api/rules/R004", json={"is_active": False, "severity": "MEDIUM"})
    assert response.status_code == 200
    r004 = response.json()
    assert r004["is_active"] is False
    assert r004["severity"] == "MEDIUM"

    # Re-activate R004
    response_reactivate = client.put("/api/rules/R004", json={"is_active": True, "severity": "HIGH"})
    assert response_reactivate.status_code == 200
    assert response_reactivate.json()["is_active"] is True

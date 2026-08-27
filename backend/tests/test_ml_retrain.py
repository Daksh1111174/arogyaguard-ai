import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.core.database import init_db, SessionLocal
from app.services.synthetic_data import generate_synthetic_data
from app.ml.ml_engine import ml_engine
from app.models.models import Claim, Patient, Policy, Provider

@pytest.fixture
def client():
    with TestClient(app) as c:
        yield c


def test_ml_engine_fitting_and_hybrid_risk_score():
    db = SessionLocal()
    claims = db.query(Claim).all()
    patients = {p.patient_id: p for p in db.query(Patient).all()}
    policies = {p.policy_id: p for p in db.query(Policy).all()}
    providers = {p.provider_id: p for p in db.query(Provider).all()}
    db.close()

    assert len(claims) > 0
    ml_engine.fit(claims, patients, policies, providers)
    assert ml_engine.is_fitted is True

    # Test single claim prediction
    test_claim = claims[0]
    patient = patients[test_claim.patient_id]
    policy = policies[test_claim.policy_id]
    provider = providers[test_claim.provider_id]
    patient_claims = [c for c in claims if c.patient_id == test_claim.patient_id]

    pred = ml_engine.predict_claim(test_claim, patient, policy, provider, patient_claims, claims)
    assert "isolation_forest_score" in pred
    assert 0.0 <= pred["isolation_forest_score"] <= 1.0
    assert "supervised_risk_prob" in pred
    assert 0.0 <= pred["supervised_risk_prob"] <= 1.0


def test_retrain_models_api_endpoint(client):
    response = client.post("/api/models/retrain")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "SUCCESS"
    assert data["samples_trained"] > 0
    assert "accuracy" in data
    assert "f1_score" in data
    assert "confusion_matrix" in data
    assert "feature_importances" in data

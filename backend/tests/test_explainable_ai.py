import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.core.database import SessionLocal
from app.ml.ml_engine import ml_engine
from app.models.models import Claim, Patient, Policy, Provider

@pytest.fixture
def client():
    with TestClient(app) as c:
        yield c


def test_shap_local_feature_attribution():
    db = SessionLocal()
    claim = db.query(Claim).first()
    patient = db.query(Patient).filter(Patient.patient_id == claim.patient_id).first()
    policy = db.query(Policy).filter(Policy.policy_id == claim.policy_id).first()
    provider = db.query(Provider).filter(Provider.provider_id == claim.provider_id).first()
    history = db.query(Claim).filter(Claim.patient_id == claim.patient_id).all()
    all_claims = db.query(Claim).limit(50).all()
    db.close()

    pred = ml_engine.predict_claim(claim, patient, policy, provider, history, all_claims)
    assert "feature_impacts" in pred
    assert "positive_drivers" in pred
    assert "negative_drivers" in pred
    assert len(pred["feature_impacts"]) > 0


def test_global_shap_summary_api_endpoint(client):
    response = client.get("/api/analytics/shap-global")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) > 0
    assert "feature" in data[0]
    assert "mean_shap_value" in data[0]

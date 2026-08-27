import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.core.database import init_db, SessionLocal
from app.services.synthetic_data import generate_synthetic_data
from app.services.claim_service import ClaimService
from app.models.models import Claim

@pytest.fixture
def client():
    with TestClient(app) as c:
        yield c


def test_claim_intake_validation(client):
    db = SessionLocal()
    claim = db.query(Claim).first()
    db.close()
    
    assert claim is not None
    response = client.post(f"/api/claims/{claim.claim_id}/validate")
    assert response.status_code == 200
    data = response.json()
    assert "is_valid" in data
    assert "policy_status" in data
    assert "coverage_available" in data


def test_claims_export_csv(client):
    response = client.get("/api/claims/export")
    assert response.status_code == 200
    assert response.headers["content-type"] == "text/csv; charset=utf-8"
    assert "Claim_ID,Patient_ID,Policy_ID" in response.text


def test_batch_claim_status_update(client):
    db = SessionLocal()
    claims = db.query(Claim).limit(2).all()
    c_ids = [c.claim_id for c in claims]
    db.close()

    response = client.post("/api/claims/batch-status", json={
        "claim_ids": c_ids,
        "status": "APPROVED",
        "reason": "Test batch approval decision.",
        "user_id": "TEST_ADMIN"
    })
    assert response.status_code == 200
    res_claims = response.json()
    assert len(res_claims) == 2
    assert res_claims[0]["claim_status"] == "APPROVED"

import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.core.database import init_db, SessionLocal
from app.services.synthetic_data import generate_synthetic_data

@pytest.fixture(scope="session", autouse=True)
def setup_database():
    init_db()
    db = SessionLocal()
    generate_synthetic_data(db)
    db.close()

@pytest.fixture
def client():
    with TestClient(app) as c:
        yield c


def test_root_endpoint(client):
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["platform"] == "ArogyaGuard AI"
    assert data["status"] == "OPERATIONAL"


def test_health_endpoint(client):
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "HEALTHY"


def test_dashboard_overview(client):
    response = client.get("/api/dashboard/overview")
    assert response.status_code == 200
    data = response.json()
    assert "total_claims" in data
    assert "potential_anomaly_amount" in data
    assert "risk_distribution" in data


def test_claims_list(client):
    response = client.get("/api/claims?limit=10")
    assert response.status_code == 200
    data = response.json()
    assert "claims" in data
    assert len(data["claims"]) > 0


def test_patients_list(client):
    response = client.get("/api/patients?limit=10")
    assert response.status_code == 200
    data = response.json()
    assert "patients" in data
    assert len(data["patients"]) > 0


def test_policies_list(client):
    response = client.get("/api/policies?limit=10")
    assert response.status_code == 200
    data = response.json()
    assert "policies" in data
    assert len(data["policies"]) > 0


def test_audit_logs_list(client):
    response = client.get("/api/audit-logs?limit=10")
    assert response.status_code == 200
    data = response.json()
    assert "logs" in data
    assert len(data["logs"]) > 0


def test_financial_analytics(client):
    response = client.get("/api/analytics/financial")
    assert response.status_code == 200
    data = response.json()
    assert "approval_rate" in data
    assert "total_claimed_amount" in data


def test_models_performance(client):
    response = client.get("/api/models/performance")
    assert response.status_code == 200
    data = response.json()
    assert "accuracy" in data
    assert "f1_score" in data
    assert "confusion_matrix" in data

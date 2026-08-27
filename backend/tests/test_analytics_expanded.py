import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.core.database import SessionLocal
from app.analytics.analytics_service import AnalyticsService

@pytest.fixture
def client():
    with TestClient(app) as c:
        yield c


def test_financial_analytics_service():
    db = SessionLocal()
    res = AnalyticsService.get_financial_analytics(db)
    db.close()

    assert "loss_ratio_percent" in res
    assert "earned_premium" in res
    assert "rejected_savings" in res
    assert "loss_ratio_status" in res
    assert res["loss_ratio_status"] in ["HEALTHY", "WARNING", "CRITICAL"]
    assert "policy_breakdown" in res


def test_financial_analytics_api_endpoint(client):
    response = client.get("/api/analytics/financial")
    assert response.status_code == 200
    data = response.json()
    assert "loss_ratio_percent" in data
    assert "approval_rate" in data
    assert "rejection_rate" in data

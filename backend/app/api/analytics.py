from typing import Dict, Any
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.schemas import FinancialAnalyticsSchema
from app.analytics.analytics_service import AnalyticsService

from app.ml.ml_engine import ml_engine
from app.models.models import Claim, Patient, Policy, Provider

router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get("/financial", response_model=FinancialAnalyticsSchema)
def get_financial_analytics(db: Session = Depends(get_db)):
    """Retrieves financial insurance analytics including claim cost ratios, approval rates, and policy breakdown."""
    return AnalyticsService.get_financial_analytics(db)


@router.get("/fraud", response_model=Dict[str, Any])
def get_fraud_analytics(db: Session = Depends(get_db)):
    """Retrieves dedicated AI anomaly & fraud distribution analytics."""
    overview = AnalyticsService.get_dashboard_overview(db)
    return {
        "total_claims": overview["total_claims"],
        "high_risk_claims_count": overview["high_risk_claims_count"],
        "potential_anomaly_amount": overview["potential_anomaly_amount"],
        "risk_distribution": overview["risk_distribution"],
        "monthly_trends": overview["monthly_trends"],
        "top_risky_providers": overview["top_risky_providers"]
    }


@router.get("/shap-global")
def get_global_shap_summary(db: Session = Depends(get_db)):
    """Retrieves global mean absolute SHAP value impact across historical claims dataset."""
    claims = db.query(Claim).all()
    patients = {p.patient_id: p for p in db.query(Patient).all()}
    policies = {p.policy_id: p for p in db.query(Policy).all()}
    providers = {p.provider_id: p for p in db.query(Provider).all()}
    return ml_engine.compute_global_shap_summary(claims, patients, policies, providers)

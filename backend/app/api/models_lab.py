from typing import Dict, Any
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.schemas import ModelPerformanceSchema, ModelRetrainResponse
from app.ml.ml_engine import ml_engine
from app.models.models import Claim, Patient, Policy, Provider

router = APIRouter(prefix="/models", tags=["Model Lab"])


@router.get("/performance", response_model=ModelPerformanceSchema)
def get_model_performance(db: Session = Depends(get_db)):
    """Retrieves Data Science Machine Learning metrics (Precision, Recall, F1, ROC-AUC, Confusion Matrix, Feature Importance)."""
    claims = db.query(Claim).all()
    patients = {p.patient_id: p for p in db.query(Patient).all()}
    policies = {p.policy_id: p for p in db.query(Policy).all()}
    providers = {p.provider_id: p for p in db.query(Provider).all()}
    return ml_engine.evaluate_model_performance(claims, patients, policies, providers)


@router.post("/retrain", response_model=ModelRetrainResponse)
def retrain_models(db: Session = Depends(get_db)):
    """Triggers ML model re-fitting on live database claims and returns updated evaluation metrics."""
    return ml_engine.retrain_models(db)

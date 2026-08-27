from fastapi import APIRouter
from app.api.dashboard import router as dashboard_router
from app.api.claims import router as claims_router
from app.api.patients import router as patients_router
from app.api.policies import router as policies_router
from app.api.providers import router as providers_router
from app.api.analytics import router as analytics_router
from app.api.models_lab import router as models_lab_router
from app.api.alerts import router as alerts_router
from app.api.audit import router as audit_router
from app.api.rules import router as rules_router

api_router = APIRouter(prefix="/api")
api_router.include_router(dashboard_router)
api_router.include_router(claims_router)
api_router.include_router(patients_router)
api_router.include_router(policies_router)
api_router.include_router(providers_router)
api_router.include_router(analytics_router)
api_router.include_router(models_lab_router)
api_router.include_router(alerts_router)
api_router.include_router(audit_router)
api_router.include_router(rules_router)

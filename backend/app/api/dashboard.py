from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.schemas import DashboardOverviewSchema
from app.analytics.analytics_service import AnalyticsService

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/overview", response_model=DashboardOverviewSchema)
def get_dashboard_overview(db: Session = Depends(get_db)):
    """Returns high-level KPI operational statistics for ArogyaGuard AI enterprise dashboard."""
    return AnalyticsService.get_dashboard_overview(db)

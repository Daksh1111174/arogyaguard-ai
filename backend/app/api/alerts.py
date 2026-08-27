from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.schemas import AlertSchema
from app.models.models import Alert

router = APIRouter(prefix="/alerts", tags=["Alerts"])


@router.get("", response_model=List[AlertSchema])
def list_alerts(resolved: bool = False, db: Session = Depends(get_db)):
    """Retrieves operational anomaly alerts."""
    return db.query(Alert).filter(Alert.is_resolved == resolved).order_by(Alert.created_at.desc()).all()


@router.post("/{alert_id}/resolve", response_model=AlertSchema)
def resolve_alert(alert_id: int, db: Session = Depends(get_db)):
    """Marks an alert as resolved."""
    alert = db.query(Alert).filter(Alert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found.")
    alert.is_resolved = True
    db.commit()
    db.refresh(alert)
    return alert

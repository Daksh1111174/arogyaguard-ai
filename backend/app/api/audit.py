from typing import List, Dict, Any, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.schemas import AuditLogSchema, AuditLogsPaginatedResponse
from app.models.models import AuditLog

router = APIRouter(prefix="/audit-logs", tags=["Audit Log"])


@router.get("", response_model=AuditLogsPaginatedResponse)
def list_audit_logs(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    claim_id: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Retrieves operational audit logs tracking reviewer decisions and system events."""
    query = db.query(AuditLog)
    if claim_id:
        query = query.filter(AuditLog.claim_id == claim_id)
    total = query.count()
    logs = query.order_by(AuditLog.timestamp.desc()).offset(skip).limit(limit).all()
    return {"total": total, "logs": logs}

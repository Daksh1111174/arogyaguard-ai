from typing import List, Dict, Any, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.schemas import PolicyResponse, PoliciesPaginatedResponse
from app.models.models import Policy

router = APIRouter(prefix="/policies", tags=["Policies"])


@router.get("", response_model=PoliciesPaginatedResponse)
def list_policies(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    policy_type: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Retrieves list of insurance policies."""
    query = db.query(Policy)
    if policy_type:
        query = query.filter(Policy.policy_type == policy_type)
    total = query.count()
    policies = query.offset(skip).limit(limit).all()
    return {"total": total, "policies": policies}


@router.get("/{policy_id}", response_model=PolicyResponse)
def get_policy(policy_id: str, db: Session = Depends(get_db)):
    """Retrieves policy detail by ID."""
    policy = db.query(Policy).filter(Policy.policy_id == policy_id).first()
    if not policy:
        raise HTTPException(status_code=404, detail=f"Policy '{policy_id}' not found.")
    return policy

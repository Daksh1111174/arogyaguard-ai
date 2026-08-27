from typing import Optional, List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.responses import Response
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.schemas import ClaimResponse, ClaimCreate, ClaimStatusUpdate, ClaimsPaginatedResponse, BatchClaimStatusUpdate, ClaimValidationResult
from app.services.claim_service import ClaimService
from app.models.models import AuditLog

router = APIRouter(prefix="/claims", tags=["Claims Management"])


@router.get("", response_model=ClaimsPaginatedResponse)
def get_claims(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    status: Optional[str] = None,
    risk_level: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Retrieves paginated list of claims with optional status/risk filtering and search."""
    claims, total = ClaimService.get_claims(db, skip, limit, status, risk_level, search)
    return {
        "total": total,
        "skip": skip,
        "limit": limit,
        "claims": claims
    }


@router.get("/export")
def export_claims(
    status: Optional[str] = None,
    risk_level: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Exports claims data as CSV for auditors and claims managers."""
    csv_data = ClaimService.export_claims_csv(db, status, risk_level, search)
    return Response(
        content=csv_data,
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=arogyaguard_claims_export.csv"}
    )


@router.get("/{claim_id}", response_model=ClaimResponse)
def get_claim_detail(claim_id: str, db: Session = Depends(get_db)):
    """Retrieves full details of a specific claim including patient, policy, risk score, and rule results."""
    claim = ClaimService.get_claim_by_id(db, claim_id)
    if not claim:
        raise HTTPException(status_code=404, detail=f"Claim '{claim_id}' not found.")
    return claim


@router.post("/{claim_id}/validate", response_model=ClaimValidationResult)
def validate_claim(claim_id: str, db: Session = Depends(get_db)):
    """Runs pre-adjudication intake validation on patient policy status and coverage bounds."""
    try:
        return ClaimService.validate_claim_intake(db, claim_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.post("", response_model=ClaimResponse, status_code=status.HTTP_201_CREATED)
def submit_claim(claim_in: ClaimCreate, db: Session = Depends(get_db)):
    """Submits a new claim and immediately triggers AI validation & risk scoring."""
    return ClaimService.create_claim(db, claim_in)


@router.post("/{claim_id}/analyze", response_model=ClaimResponse)
def reanalyze_claim(claim_id: str, db: Session = Depends(get_db)):
    """Forces re-execution of deterministic rules and ML anomaly scoring for a claim."""
    claim = ClaimService.get_claim_by_id(db, claim_id)
    if not claim:
        raise HTTPException(status_code=404, detail=f"Claim '{claim_id}' not found.")
    return ClaimService.analyze_claim(db, claim)


@router.post("/{claim_id}/status", response_model=ClaimResponse)
def update_claim_status(claim_id: str, update_in: ClaimStatusUpdate, db: Session = Depends(get_db)):
    """Updates claim operational status (APPROVE, REJECT, REQUEST_INFO, INVESTIGATION) with audit reason."""
    try:
        return ClaimService.update_claim_status(db, claim_id, update_in)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.post("/batch-status", response_model=List[ClaimResponse])
def batch_update_claim_status(batch_in: BatchClaimStatusUpdate, db: Session = Depends(get_db)):
    """Batch updates operational status (APPROVE or REJECT) for multiple selected claims."""
    return ClaimService.batch_update_claim_status(
        db, batch_in.claim_ids, batch_in.status, batch_in.reason, batch_in.user_id
    )

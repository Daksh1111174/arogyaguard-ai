from typing import List, Dict, Any, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.schemas import ProviderResponse
from app.models.models import Provider, Claim, RiskScore

router = APIRouter(prefix="/providers", tags=["Providers"])


@router.get("", response_model=Dict[str, Any])
def list_providers(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Retrieves synthetic hospital and provider network profiles with risk scores."""
    query = db.query(Provider)
    if search:
        query = query.filter(
            (Provider.hospital_name.like(f"%{search}%")) |
            (Provider.city.like(f"%{search}%")) |
            (Provider.specialization.like(f"%{search}%"))
        )
    total = query.count()
    providers = query.order_by(Provider.provider_risk_score.desc()).offset(skip).limit(limit).all()
    
    provider_data = []
    for p in providers:
        p_claims = db.query(Claim).filter(Claim.provider_id == p.provider_id).all()
        p_val = sum(c.claim_amount for c in p_claims)
        p_high_risk = db.query(Claim).join(RiskScore).filter(
            Claim.provider_id == p.provider_id,
            RiskScore.risk_level.in_(["HIGH", "CRITICAL"])
        ).count()
        
        provider_data.append({
            "provider_id": p.provider_id,
            "hospital_name": p.hospital_name,
            "city": p.city,
            "hospital_type": p.hospital_type,
            "specialization": p.specialization,
            "network_status": p.network_status,
            "provider_risk_score": p.provider_risk_score,
            "total_claims": len(p_claims),
            "total_claimed_value": p_val,
            "high_risk_claims": p_high_risk,
            "created_at": p.created_at
        })

    return {"total": total, "providers": provider_data}


@router.get("/{provider_id}", response_model=ProviderResponse)
def get_provider(provider_id: str, db: Session = Depends(get_db)):
    """Retrieves provider detail by ID."""
    provider = db.query(Provider).filter(Provider.provider_id == provider_id).first()
    if not provider:
        raise HTTPException(status_code=404, detail=f"Provider '{provider_id}' not found.")
    return provider

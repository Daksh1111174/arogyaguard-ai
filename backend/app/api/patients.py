from typing import List, Dict, Any, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.schemas import PatientResponse, PatientsPaginatedResponse
from app.models.models import Patient, Claim

router = APIRouter(prefix="/patients", tags=["Patients"])


@router.get("", response_model=PatientsPaginatedResponse)
def list_patients(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Retrieves paginated synthetic patient demographic profiles."""
    query = db.query(Patient)
    if search:
        query = query.filter(
            (Patient.patient_id.like(f"%{search}%")) |
            (Patient.city.like(f"%{search}%")) |
            (Patient.occupation_category.like(f"%{search}%"))
        )
    total = query.count()
    patients = query.offset(skip).limit(limit).all()
    return {"total": total, "patients": patients}


@router.get("/{patient_id}", response_model=PatientResponse)
def get_patient(patient_id: str, db: Session = Depends(get_db)):
    """Retrieves patient detail by ID."""
    patient = db.query(Patient).filter(Patient.patient_id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail=f"Patient '{patient_id}' not found.")
    return patient

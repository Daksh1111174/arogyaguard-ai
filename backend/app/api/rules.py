from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.schemas import FraudRuleSchema, FraudRuleUpdate
from app.models.models import FraudRule, RuleResult

router = APIRouter(prefix="/rules", tags=["Fraud Rules Engine"])


@router.get("", response_model=List[FraudRuleSchema])
def list_rules(db: Session = Depends(get_db)):
    """Retrieves all registered deterministic business rules and trigger metrics."""
    rules = db.query(FraudRule).all()
    
    # Calculate trigger metrics dynamically from RuleResult table
    results = []
    for r in rules:
        count = db.query(RuleResult).filter(
            RuleResult.rule_id == r.rule_id,
            RuleResult.triggered == True
        ).count()
        results.append({
            "rule_id": r.rule_id,
            "rule_name": r.rule_name,
            "description": r.description,
            "category": r.category,
            "severity": r.severity,
            "is_active": r.is_active,
            "trigger_count": count
        })
    return results


@router.put("/{rule_id}", response_model=FraudRuleSchema)
def update_rule(rule_id: str, rule_in: FraudRuleUpdate, db: Session = Depends(get_db)):
    """Updates rule configuration (is_active toggle or severity level)."""
    rule = db.query(FraudRule).filter(FraudRule.rule_id == rule_id).first()
    if not rule:
        raise HTTPException(status_code=404, detail=f"Rule '{rule_id}' not found.")

    if rule_in.is_active is not None:
        rule.is_active = rule_in.is_active
    if rule_in.severity is not None:
        rule.severity = rule_in.severity

    db.commit()
    db.refresh(rule)

    count = db.query(RuleResult).filter(
        RuleResult.rule_id == rule.rule_id,
        RuleResult.triggered == True
    ).count()

    return {
        "rule_id": rule.rule_id,
        "rule_name": rule.rule_name,
        "description": rule.description,
        "category": rule.category,
        "severity": rule.severity,
        "is_active": rule.is_active,
        "trigger_count": count
    }

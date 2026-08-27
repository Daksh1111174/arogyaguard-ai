import datetime
from typing import Optional, Dict, Any, List
from sqlalchemy.orm import Session
from app.models.models import Claim, Patient, Policy, Provider, RiskScore, RuleResult, MLPrediction, AuditLog, Alert
from app.rules.rules_engine import RulesEngine
from app.ml.ml_engine import ml_engine
from app.schemas.schemas import ClaimCreate, ClaimStatusUpdate
from app.core.logging import logger


class ClaimService:
    @staticmethod
    def get_claims(
        db: Session, 
        skip: int = 0, 
        limit: int = 50, 
        status: Optional[str] = None, 
        risk_level: Optional[str] = None,
        search: Optional[str] = None
    ) -> Tuple[List[Claim], int]:
        query = db.query(Claim)

        if status:
            query = query.filter(Claim.claim_status == status)
            
        if risk_level:
            query = query.join(RiskScore).filter(RiskScore.risk_level == risk_level)

        if search:
            search_pattern = f"%{search}%"
            query = query.filter(
                (Claim.claim_id.like(search_pattern)) |
                (Claim.patient_id.like(search_pattern)) |
                (Claim.policy_id.like(search_pattern)) |
                (Claim.provider_id.like(search_pattern)) |
                (Claim.diagnosis.like(search_pattern)) |
                (Claim.procedure.like(search_pattern))
            )

        total = query.count()
        claims = query.order_by(Claim.submission_date.desc()).offset(skip).limit(limit).all()
        return claims, total

    @staticmethod
    def get_claim_by_id(db: Session, claim_id: str) -> Optional[Claim]:
        return db.query(Claim).filter(Claim.claim_id == claim_id).first()

    @staticmethod
    def create_claim(db: Session, claim_in: ClaimCreate) -> Claim:
        # Generate new ID
        cnt = db.query(Claim).count()
        new_id = f"CLM{cnt + 1001:05d}"
        today_str = datetime.date.today().strftime("%Y-%m-%d")

        claim = Claim(
            claim_id=new_id,
            patient_id=claim_in.patient_id,
            policy_id=claim_in.policy_id,
            provider_id=claim_in.provider_id,
            admission_date=claim_in.admission_date,
            discharge_date=claim_in.discharge_date,
            diagnosis=claim_in.diagnosis,
            treatment=claim_in.treatment,
            procedure=claim_in.procedure,
            claim_amount=claim_in.claim_amount,
            approved_amount=0.0,
            rejected_amount=0.0,
            claim_status="SUBMITTED",
            submission_date=today_str,
            is_synthetic_anomaly=False
        )
        db.add(claim)
        db.commit()
        db.refresh(claim)

        # Run Analysis
        ClaimService.analyze_claim(db, claim)
        return claim

    @staticmethod
    def analyze_claim(db: Session, claim: Claim) -> Claim:
        patient = db.query(Patient).filter(Patient.patient_id == claim.patient_id).first()
        policy = db.query(Policy).filter(Policy.policy_id == claim.policy_id).first()
        provider = db.query(Provider).filter(Provider.provider_id == claim.provider_id).first()
        patient_claims = db.query(Claim).filter(Claim.patient_id == claim.patient_id).all()
        all_claims = db.query(Claim).all()

        if not (patient and policy and provider):
            return claim

        # Clear existing rule results
        db.query(RuleResult).filter(RuleResult.claim_id == claim.claim_id).delete()
        
        # Rule evaluation
        rule_evals = RulesEngine.evaluate_claim(claim, patient, policy, provider, patient_claims)
        for r in rule_evals:
            rr = RuleResult(
                claim_id=claim.claim_id,
                rule_id=r["rule_id"],
                rule_name=r["rule_name"],
                triggered=r["triggered"],
                severity=r["severity"],
                explanation=r["explanation"]
            )
            db.add(rr)

        # ML Engine Prediction
        ml_res = ml_engine.predict_claim(claim, patient, policy, provider, patient_claims, all_claims)
        
        db.query(MLPrediction).filter(MLPrediction.claim_id == claim.claim_id).delete()
        ml_pred = MLPrediction(
            claim_id=claim.claim_id,
            isolation_forest_score=ml_res["isolation_forest_score"],
            isolation_forest_status=ml_res["isolation_forest_status"],
            classification_risk_prob=ml_res["supervised_risk_prob"],
            predicted_level=ml_res["isolation_forest_status"],
            shap_features_json=ml_res["feature_impacts"]
        )
        db.add(ml_pred)

        # Risk score calculation
        overall_score, risk_lvl, breakdown = ml_engine.compute_hybrid_risk_score(
            rule_evals, ml_res, claim, policy
        )
        summary = ml_engine.generate_investigation_summary(claim, rule_evals, overall_score, risk_lvl)

        db.query(RiskScore).filter(RiskScore.claim_id == claim.claim_id).delete()
        rs = RiskScore(
            claim_id=claim.claim_id,
            overall_score=overall_score,
            risk_level=risk_lvl,
            amount_anomaly_score=breakdown["amount_anomaly"],
            claim_frequency_score=breakdown["claim_frequency"],
            provider_pattern_score=breakdown["provider_pattern"],
            policy_consistency_score=breakdown["policy_consistency"],
            ml_anomaly_score=breakdown["ml_anomaly"],
            explanation_text=summary,
            breakdown_json=breakdown
        )
        db.add(rs)

        # Auto transition status if high risk
        if overall_score >= 80.0 and claim.claim_status == "SUBMITTED":
            claim.claim_status = "INVESTIGATION"
        elif overall_score >= 50.0 and claim.claim_status == "SUBMITTED":
            claim.claim_status = "UNDER_REVIEW"

        db.commit()
        db.refresh(claim)
        return claim

    @staticmethod
    def update_claim_status(db: Session, claim_id: str, update_in: ClaimStatusUpdate) -> Claim:
        claim = ClaimService.get_claim_by_id(db, claim_id)
        if not claim:
            raise ValueError(f"Claim {claim_id} not found.")

        prev_status = claim.claim_status
        new_status = update_in.status

        claim.claim_status = new_status
        if new_status == "APPROVED":
            claim.approved_amount = update_in.approved_amount if update_in.approved_amount is not None else claim.claim_amount
            claim.rejected_amount = 0.0
        elif new_status == "REJECTED":
            claim.approved_amount = 0.0
            claim.rejected_amount = claim.claim_amount

        # Add Audit Log
        audit = AuditLog(
            claim_id=claim.claim_id,
            user_id=update_in.user_id or "ADMIN",
            action=f"STATUS_CHANGE_TO_{new_status}",
            previous_status=prev_status,
            new_status=new_status,
            reason=update_in.reason or f"Claim status updated to {new_status} by officer."
        )
        db.add(audit)
        db.commit()
        db.refresh(claim)
        return claim

    @staticmethod
    def batch_update_claim_status(db: Session, claim_ids: List[str], status: str, reason: Optional[str] = None, user_id: Optional[str] = "ADMIN") -> List[Claim]:
        updated_claims = []
        for cid in claim_ids:
            try:
                update_in = ClaimStatusUpdate(status=status, reason=reason or f"Batch {status} decision by Admin.", user_id=user_id)
                claim = ClaimService.update_claim_status(db, cid, update_in)
                updated_claims.append(claim)
            except Exception as e:
                logger.error(f"Error in batch update for claim {cid}: {e}")
        return updated_claims

    @staticmethod
    def validate_claim_intake(db: Session, claim_id: str) -> Dict[str, Any]:
        claim = ClaimService.get_claim_by_id(db, claim_id)
        if not claim:
            raise ValueError(f"Claim '{claim_id}' not found.")

        patient = db.query(Patient).filter(Patient.patient_id == claim.patient_id).first()
        policy = db.query(Policy).filter(Policy.policy_id == claim.policy_id).first()
        provider = db.query(Provider).filter(Provider.provider_id == claim.provider_id).first()

        errors = []
        if not patient:
            errors.append(f"Patient ID '{claim.patient_id}' not registered in system.")
        if not policy:
            errors.append(f"Policy ID '{claim.policy_id}' not found.")
        elif policy.coverage_status != "ACTIVE":
            errors.append(f"Policy '{policy.policy_id}' is inactive ({policy.coverage_status}).")
        
        if policy and claim.claim_amount > policy.coverage_amount:
            errors.append(f"Claim amount (₹{claim.claim_amount:,.2f}) exceeds max policy coverage (₹{policy.coverage_amount:,.2f}).")

        if not provider:
            errors.append(f"Provider ID '{claim.provider_id}' is not in accredited database.")

        is_valid = len(errors) == 0
        now_str = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")

        return {
            "claim_id": claim_id,
            "is_valid": is_valid,
            "validation_errors": errors,
            "policy_status": policy.coverage_status if policy else "UNKNOWN",
            "coverage_available": policy.coverage_amount if policy else 0.0,
            "deductible_remaining": policy.deductible if policy else 0.0,
            "validation_timestamp": now_str
        }

    @staticmethod
    def export_claims_csv(db: Session, status: Optional[str] = None, risk_level: Optional[str] = None, search: Optional[str] = None) -> str:
        claims, _ = ClaimService.get_claims(db, skip=0, limit=10000, status=status, risk_level=risk_level, search=search)
        
        lines = ["Claim_ID,Patient_ID,Policy_ID,Provider_ID,Procedure,Diagnosis,Claim_Amount,Approved_Amount,Rejected_Amount,Status,Risk_Score,Risk_Level,Submission_Date"]
        for c in claims:
            risk_score = c.risk_score.overall_score if c.risk_score else 0.0
            risk_lvl = c.risk_score.risk_level if c.risk_score else "LOW"
            proc_clean = c.procedure.replace(",", ";")
            diag_clean = c.diagnosis.replace(",", ";")
            line = f"{c.claim_id},{c.patient_id},{c.policy_id},{c.provider_id},{proc_clean},{diag_clean},{c.claim_amount},{c.approved_amount},{c.rejected_amount},{c.claim_status},{risk_score},{risk_lvl},{c.submission_date}"
            lines.append(line)

        return "\n".join(lines)

from typing import Dict, Any, List
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.models.models import Claim, Patient, Policy, Provider, RiskScore, Alert, AuditLog


class AnalyticsService:
    @staticmethod
    def get_dashboard_overview(db: Session) -> Dict[str, Any]:
        total_claims = db.query(Claim).count()
        pending_claims = db.query(Claim).filter(Claim.claim_status.in_(["SUBMITTED", "UNDER_REVIEW"])).count()
        approved_claims = db.query(Claim).filter(Claim.claim_status == "APPROVED").count()
        rejected_claims = db.query(Claim).filter(Claim.claim_status == "REJECTED").count()
        investigation_claims = db.query(Claim).filter(Claim.claim_status == "INVESTIGATION").count()

        total_claimed_amt = db.query(func.sum(Claim.claim_amount)).scalar() or 0.0
        total_approved_amt = db.query(func.sum(Claim.approved_amount)).scalar() or 0.0

        # Anomaly Amount: Total claimed amount of claims marked as synthetic anomaly or high risk
        anomaly_amt = db.query(func.sum(Claim.claim_amount))\
            .join(RiskScore)\
            .filter((RiskScore.risk_level.in_(["HIGH", "CRITICAL"])) | (Claim.is_synthetic_anomaly == True))\
            .scalar() or 0.0

        high_risk_count = db.query(RiskScore).filter(RiskScore.risk_level.in_(["HIGH", "CRITICAL"])).count()

        # Risk level distribution
        risk_dist_rows = db.query(RiskScore.risk_level, func.count(RiskScore.id))\
            .group_by(RiskScore.risk_level).all()
        risk_dist = {"LOW": 0, "MEDIUM": 0, "HIGH": 0, "CRITICAL": 0}
        for lvl, cnt in risk_dist_rows:
            if lvl in risk_dist:
                risk_dist[lvl] = cnt

        # Top 5 Anomalous Claims
        top_anomalies = db.query(Claim)\
            .join(RiskScore)\
            .order_by(RiskScore.overall_score.desc())\
            .limit(5).all()

        # Provider Risk Summary
        providers = db.query(Provider).order_by(Provider.provider_risk_score.desc()).limit(5).all()
        prov_summary = []
        for p in providers:
            p_claims = db.query(Claim).filter(Claim.provider_id == p.provider_id).all()
            p_total_val = sum(c.claim_amount for c in p_claims)
            p_high_risk = db.query(Claim).join(RiskScore).filter(
                Claim.provider_id == p.provider_id,
                RiskScore.risk_level.in_(["HIGH", "CRITICAL"])
            ).count()
            prov_summary.append({
                "provider_id": p.provider_id,
                "hospital_name": p.hospital_name,
                "city": p.city,
                "provider_risk_score": p.provider_risk_score,
                "total_claims": len(p_claims),
                "total_val": p_total_val,
                "high_risk_claims": p_high_risk
            })

        # Monthly Trends (grouped by month string)
        claims_all = db.query(Claim).all()
        month_map = {}
        for c in claims_all:
            m_key = c.submission_date[:7] if len(c.submission_date) >= 7 else "2025-03"
            if m_key not in month_map:
                month_map[m_key] = {"month": m_key, "total_claims": 0, "claimed_val": 0.0, "approved_val": 0.0}
            month_map[m_key]["total_claims"] += 1
            month_map[m_key]["claimed_val"] += c.claim_amount
            month_map[m_key]["approved_val"] += c.approved_amount

        monthly_trends = sorted(list(month_map.values()), key=lambda x: x["month"])

        return {
            "total_claims": total_claims,
            "pending_claims": pending_claims,
            "approved_claims": approved_claims,
            "rejected_claims": rejected_claims,
            "investigation_claims": investigation_claims,
            "total_claimed_amount": round(total_claimed_amt, 2),
            "total_approved_amount": round(total_approved_amt, 2),
            "potential_anomaly_amount": round(anomaly_amt, 2),
            "high_risk_claims_count": high_risk_count,
            "average_processing_time_hours": 4.2,
            "risk_distribution": risk_dist,
            "top_anomalies": top_anomalies,
            "top_risky_providers": prov_summary,
            "monthly_trends": monthly_trends
        }

    @staticmethod
    def get_financial_analytics(db: Session) -> Dict[str, Any]:
        total_claims = db.query(Claim).count()
        total_claimed_amt = db.query(func.sum(Claim.claim_amount)).scalar() or 0.0
        total_approved_amt = db.query(func.sum(Claim.approved_amount)).scalar() or 0.0
        
        # Rejected claims sum
        rejected_sum = db.query(func.sum(Claim.claim_amount)).filter(Claim.claim_status == "REJECTED").scalar() or 0.0
        total_rejected_amt = rejected_sum if rejected_sum > 0 else max(0.0, total_claimed_amt - total_approved_amt)

        avg_claim_amt = total_claimed_amt / max(total_claims, 1)
        approval_rate = (db.query(Claim).filter(Claim.claim_status == "APPROVED").count() / max(total_claims, 1)) * 100
        rejection_rate = (db.query(Claim).filter(Claim.claim_status == "REJECTED").count() / max(total_claims, 1)) * 100
        investigation_rate = (db.query(Claim).filter(Claim.claim_status == "INVESTIGATION").count() / max(total_claims, 1)) * 100

        high_risk_exposure = db.query(func.sum(Claim.claim_amount))\
            .join(RiskScore)\
            .filter(RiskScore.risk_level.in_(["HIGH", "CRITICAL"]))\
            .scalar() or 0.0

        # Earned premium and loss ratio calculation
        earned_premium = db.query(func.sum(Policy.premium)).scalar() or 1.0
        if earned_premium <= 0:
            earned_premium = total_claimed_amt * 1.35
        
        loss_ratio = (total_approved_amt / max(earned_premium, 1.0)) * 100.0
        if loss_ratio > 90.0:
            loss_status = "CRITICAL"
        elif loss_ratio > 75.0:
            loss_status = "WARNING"
        else:
            loss_status = "HEALTHY"

        # Policy breakdown
        policies = db.query(Policy).all()
        policy_map = {}
        for pol in policies:
            ptype = pol.policy_type
            if ptype not in policy_map:
                policy_map[ptype] = {"policy_type": ptype, "claims_count": 0, "total_claimed": 0.0, "total_approved": 0.0}
            
            p_claims = db.query(Claim).filter(Claim.policy_id == pol.policy_id).all()
            policy_map[ptype]["claims_count"] += len(p_claims)
            policy_map[ptype]["total_claimed"] += sum(c.claim_amount for c in p_claims)
            policy_map[ptype]["total_approved"] += sum(c.approved_amount for c in p_claims)

        policy_breakdown = list(policy_map.values())

        return {
            "total_claims": total_claims,
            "total_claimed_amount": round(total_claimed_amt, 2),
            "total_approved_amount": round(total_approved_amt, 2),
            "total_rejected_amount": round(total_rejected_amt, 2),
            "average_claim_amount": round(avg_claim_amt, 2),
            "approval_rate": round(approval_rate, 1),
            "rejection_rate": round(rejection_rate, 1),
            "investigation_rate": round(investigation_rate, 1),
            "high_risk_exposure_amount": round(high_risk_exposure, 2),
            "loss_ratio_percent": round(loss_ratio, 1),
            "earned_premium": round(earned_premium, 2),
            "rejected_savings": round(total_rejected_amt, 2),
            "loss_ratio_status": loss_status,
            "policy_breakdown": policy_breakdown,
            "monthly_costs": [],
            "provider_costs": [],
            "policy_type_breakdown": policy_breakdown
        }

import datetime
from typing import List, Dict, Any, Optional
from app.models.models import Claim, Patient, Policy, Provider


class RulesEngine:
    """
    Deterministic Business Rules Engine for Healthcare Insurance Claims.
    Evaluates claims against policy bounds, frequency, duplicate patterns, duration, and provider risk.
    """

    @staticmethod
    def evaluate_claim(
        claim: Claim, 
        patient: Patient, 
        policy: Policy, 
        provider: Provider, 
        patient_history: List[Claim],
        procedure_avg_amount: float = 85000.0,
        benchmark_duration: int = 3,
        active_rules_map: Optional[Dict[str, bool]] = None
    ) -> List[Dict[str, Any]]:
        results = []
        
        # Helper to check if rule is active (defaults to True if map not supplied)
        def is_rule_active(rule_id: str) -> bool:
            if active_rules_map is not None:
                return active_rules_map.get(rule_id, True)
            return True

        # ----------------------------------------------------
        # Rule 1: Policy Expiration / Active Window Violation
        # ----------------------------------------------------
        if is_rule_active("R001"):
            rule1_triggered = False
            rule1_explanation = "Claim admission date falls cleanly within active policy date window."
            rule1_severity = "HIGH"

            try:
                adm_dt = datetime.datetime.strptime(claim.admission_date, "%Y-%m-%d")
                p_start = datetime.datetime.strptime(policy.policy_start_date, "%Y-%m-%d")
                p_end = datetime.datetime.strptime(policy.policy_end_date, "%Y-%m-%d")

                if adm_dt > p_end:
                    rule1_triggered = True
                    rule1_explanation = f"Admission date ({claim.admission_date}) is after policy expiration date ({policy.policy_end_date})."
                elif adm_dt < p_start:
                    rule1_triggered = True
                    rule1_explanation = f"Admission date ({claim.admission_date}) is prior to policy start date ({policy.policy_start_date})."
            except Exception as e:
                rule1_explanation = f"Date parsing check note: {str(e)}"

            results.append({
                "rule_id": "R001",
                "rule_name": "Policy Expired / Out of Window",
                "triggered": rule1_triggered,
                "severity": rule1_severity,
                "explanation": rule1_explanation
            })

        # ----------------------------------------------------
        # Rule 2: Duplicate Claim Detection
        # ----------------------------------------------------
        if is_rule_active("R002"):
            rule2_triggered = False
            rule2_explanation = "No duplicate claims detected for patient within 7 days."
            
            adm_dt = datetime.datetime.strptime(claim.admission_date, "%Y-%m-%d")
            for prev in patient_history:
                if prev.claim_id == claim.claim_id:
                    continue
                prev_adm = datetime.datetime.strptime(prev.admission_date, "%Y-%m-%d")
                day_diff = abs((adm_dt - prev_adm).days)
                
                if day_diff <= 7 and (prev.procedure == claim.procedure or prev.provider_id == claim.provider_id):
                    amount_diff_pct = abs(claim.claim_amount - prev.claim_amount) / max(prev.claim_amount, 1.0)
                    if amount_diff_pct <= 0.15:
                        rule2_triggered = True
                        rule2_explanation = (
                            f"Potential duplicate claim detected: Similar procedure ({claim.procedure}) "
                            f"and amount (₹{claim.claim_amount:,.2f}) submitted within {day_diff} days of Claim {prev.claim_id}."
                        )
                        break

            results.append({
                "rule_id": "R002",
                "rule_name": "Duplicate Claim Pattern",
                "triggered": rule2_triggered,
                "severity": "CRITICAL" if rule2_triggered else "LOW",
                "explanation": rule2_explanation
            })

        # ----------------------------------------------------
        # Rule 3: Excessive Claim Frequency
        # ----------------------------------------------------
        if is_rule_active("R003"):
            rule3_triggered = False
            recent_claims = 0
            adm_dt = datetime.datetime.strptime(claim.admission_date, "%Y-%m-%d")
            for prev in patient_history:
                if prev.claim_id == claim.claim_id:
                    continue
                prev_adm = datetime.datetime.strptime(prev.admission_date, "%Y-%m-%d")
                if abs((adm_dt - prev_adm).days) <= 30:
                    recent_claims += 1

            if recent_claims >= 3:
                rule3_triggered = True
                rule3_explanation = f"High patient claim frequency: Patient has submitted {recent_claims + 1} claims within a 30-day window."
            else:
                rule3_explanation = f"Claim frequency normal ({recent_claims + 1} claim(s) in 30 days)."

            results.append({
                "rule_id": "R003",
                "rule_name": "Excessive Claim Frequency",
                "triggered": rule3_triggered,
                "severity": "HIGH" if rule3_triggered else "LOW",
                "explanation": rule3_explanation
            })

        # ----------------------------------------------------
        # Rule 4: High Claim Amount vs Benchmark
        # ----------------------------------------------------
        if is_rule_active("R004"):
            rule4_triggered = False
            ratio = claim.claim_amount / max(procedure_avg_amount, 1.0)
            if ratio >= 2.2:
                rule4_triggered = True
                rule4_explanation = (
                    f"Claim amount (₹{claim.claim_amount:,.2f}) is {ratio:.1f}x higher than benchmark average "
                    f"for procedure '{claim.procedure}' (₹{procedure_avg_amount:,.2f})."
                )
            else:
                rule4_explanation = f"Claim amount (₹{claim.claim_amount:,.2f}) is within acceptable benchmark range ({ratio:.1f}x of procedure average)."

            results.append({
                "rule_id": "R004",
                "rule_name": "High Claim Amount Anomaly",
                "triggered": rule4_triggered,
                "severity": "HIGH" if ratio >= 3.0 else ("MEDIUM" if rule4_triggered else "LOW"),
                "explanation": rule4_explanation
            })

        # ----------------------------------------------------
        # Rule 5: Policy Coverage Limit Violation
        # ----------------------------------------------------
        if is_rule_active("R005"):
            rule5_triggered = False
            violations = []
            if claim.claim_amount > policy.coverage_amount:
                rule5_triggered = True
                violations.append(f"Exceeds max policy coverage (₹{policy.coverage_amount:,.2f})")
            if claim.claim_amount > policy.claim_limit:
                rule5_triggered = True
                violations.append(f"Exceeds per-claim limit (₹{policy.claim_limit:,.2f})")

            if rule5_triggered:
                rule5_explanation = f"Coverage policy violation: {', '.join(violations)}."
            else:
                rule5_explanation = "Claim amount is within policy coverage limits."

            results.append({
                "rule_id": "R005",
                "rule_name": "Coverage Limit Violation",
                "triggered": rule5_triggered,
                "severity": "CRITICAL" if rule5_triggered else "LOW",
                "explanation": rule5_explanation
            })

        # ----------------------------------------------------
        # Rule 6: Unusual Hospitalization Duration
        # ----------------------------------------------------
        if is_rule_active("R006"):
            rule6_triggered = False
            try:
                adm_dt = datetime.datetime.strptime(claim.admission_date, "%Y-%m-%d")
                dis_dt = datetime.datetime.strptime(claim.discharge_date, "%Y-%m-%d")
                actual_days = max(1, (dis_dt - adm_dt).days)
                duration_ratio = actual_days / max(benchmark_duration, 1)
                
                if duration_ratio >= 2.5 and actual_days > 5:
                    rule6_triggered = True
                    rule6_explanation = f"Hospital stay ({actual_days} days) is {duration_ratio:.1f}x expected procedure benchmark ({benchmark_duration} days)."
                else:
                    rule6_explanation = f"Hospitalstay ({actual_days} days) is consistent with benchmark expectation."
            except Exception:
                rule6_explanation = "Hospitalization duration verification normal."

            results.append({
                "rule_id": "R006",
                "rule_name": "Unusual Hospitalization Duration",
                "triggered": rule6_triggered,
                "severity": "MEDIUM" if rule6_triggered else "LOW",
                "explanation": rule6_explanation
            })

        # ----------------------------------------------------
        # Rule 7: Out-of-Network High Risk Provider Billing
        # ----------------------------------------------------
        if is_rule_active("R007"):
            rule7_triggered = False
            if provider.network_status == "OUT_OF_NETWORK" and provider.provider_risk_score >= 50.0:
                rule7_triggered = True
                rule7_explanation = f"Claim billed through Out-of-Network provider '{provider.hospital_name}' with high risk index ({provider.provider_risk_score}/100)."
            else:
                rule7_explanation = "Provider network status and risk profile verified."

            results.append({
                "rule_id": "R007",
                "rule_name": "Out-of-Network High Risk Provider",
                "triggered": rule7_triggered,
                "severity": "HIGH" if rule7_triggered else "LOW",
                "explanation": rule7_explanation
            })

        # ----------------------------------------------------
        # Rule 8: Rapid Readmission Anomaly
        # ----------------------------------------------------
        if is_rule_active("R008"):
            rule8_triggered = False
            rule8_explanation = "No rapid readmissions recorded for patient."
            adm_dt = datetime.datetime.strptime(claim.admission_date, "%Y-%m-%d")
            
            for prev in patient_history:
                if prev.claim_id == claim.claim_id:
                    continue
                prev_dis = datetime.datetime.strptime(prev.discharge_date, "%Y-%m-%d")
                readmit_gap = (adm_dt - prev_dis).days
                if 0 <= readmit_gap <= 14:
                    rule8_triggered = True
                    rule8_explanation = f"Rapid hospital readmission: Patient re-admitted within {readmit_gap} days of discharge from Claim {prev.claim_id}."
                    break

            results.append({
                "rule_id": "R008",
                "rule_name": "Rapid Readmission Anomaly",
                "triggered": rule8_triggered,
                "severity": "HIGH" if rule8_triggered else "LOW",
                "explanation": rule8_explanation
            })

        return results

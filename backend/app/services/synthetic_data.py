import random
import datetime
import pandas as pd
import numpy as np
from sqlalchemy.orm import Session
from app.models.models import Patient, Policy, Provider, Claim, RiskScore, RuleResult, MLPrediction, AuditLog, Alert, FraudRule
from app.rules.rules_engine import RulesEngine
from app.ml.ml_engine import ml_engine
from app.core.logging import logger

CITIES = ["Mumbai", "Delhi", "Bengaluru", "Hyderabad", "Chennai", "Kolkata", "Pune", "Ahmedabad", "Jaipur", "Chandigarh"]
OCCUPATIONS = ["IT Professional", "Teacher", "Engineer", "Business Owner", "Consultant", "Healthcare Worker", "Accountant", "Retired", "Student", "Civil Servant"]
POLICY_TYPES = ["Individual", "Family", "Senior", "Corporate"]
HOSPITAL_TYPES = ["Multi-Specialty", "General Hospital", "Super-Specialty Institute", "Day Care Clinic"]
SPECIALIZATIONS = ["Cardiology", "Orthopedics", "Oncology", "Neurology", "Gastroenterology", "General Surgery", "Pulmonology"]

PROCEDURES_BENCHMARKS = {
    "Coronary Angioplasty": {"diagnosis": "Coronary Artery Disease", "treatment": "Cardiac Stenting", "base_cost": 180000, "duration": 3},
    "Total Knee Replacement": {"diagnosis": "Osteoarthritis Severity Grade IV", "treatment": "Orthopedic Surgery", "base_cost": 220000, "duration": 5},
    "Laparoscopic Cholecystectomy": {"diagnosis": "Acute Cholecystitis", "treatment": "Gallbladder Removal", "base_cost": 65000, "duration": 2},
    "Appendectomy": {"diagnosis": "Acute Appendicitis", "treatment": "Surgical Removal", "base_cost": 55000, "duration": 2},
    "Chemotherapy Session": {"diagnosis": "Malignant Neoplasm", "treatment": "Infusion Therapy", "base_cost": 45000, "duration": 1},
    "Cataract Surgery with IOL": {"diagnosis": "Senile Cataract", "treatment": "Phacoemulsification", "base_cost": 38000, "duration": 1},
    "MRI Spine & Diskectomy": {"diagnosis": "Lumbar Herniated Disk", "treatment": "Neurosurgical Excision", "base_cost": 110000, "duration": 4},
    "Dengue Fever Management": {"diagnosis": "Dengue Hemorrhagic Fever", "treatment": "ICU Supportive Care", "base_cost": 42000, "duration": 4},
}

HOSPITAL_NAMES = [
    "Apollo Speciality Hospital", "Fortis Healthcare Center", "Max Super Speciality Hospital",
    "Manipal Hospital", "Narayana Health", "Medanta The Medicity", "Kokilaben Dhirubhai Ambani Hospital",
    "Lilavati Hospital & Research Centre", "Artemis Hospital", "Sir Ganga Ram Hospital",
    "Columbia Asia Hospital", "Care Hospitals", "Aster CMI Hospital", "Global Hospitals",
    "KIMS Hospitals"
]


def generate_synthetic_data(db: Session, patients_cnt=150, providers_cnt=25, claims_cnt=450, anomaly_rate=0.18):
    """
    Generates realistic synthetic data for Patients, Policies, Providers, and Claims.
    Includes both normal claims and synthetic anomalous claims.
    """
    logger.info("Generating synthetic healthcare insurance dataset...")

    # Clear existing data
    db.query(Alert).delete(synchronize_session=False)
    db.query(AuditLog).delete(synchronize_session=False)
    db.query(MLPrediction).delete(synchronize_session=False)
    db.query(RuleResult).delete(synchronize_session=False)
    db.query(RiskScore).delete(synchronize_session=False)
    db.query(FraudRule).delete(synchronize_session=False)
    db.query(Claim).delete(synchronize_session=False)
    db.query(Provider).delete(synchronize_session=False)
    db.query(Policy).delete(synchronize_session=False)
    db.query(Patient).delete(synchronize_session=False)
    db.commit()
    db.expire_all()

    # 0. Seed Fraud Rules Definitions (R001 - R008)
    standard_rules = [
        FraudRule(rule_id="R001", rule_name="Policy Expired / Out of Window", description="Checks if claim admission date falls outside active policy dates.", category="POLICY", severity="HIGH", is_active=True),
        FraudRule(rule_id="R002", rule_name="Duplicate Claim Pattern", description="Detects similar treatment/amount claims for patient within 7 days.", category="DUPLICATE", severity="CRITICAL", is_active=True),
        FraudRule(rule_id="R003", rule_name="Excessive Claim Frequency", description="Flags patients submitting >= 3 claims within 30 days.", category="FREQUENCY", severity="HIGH", is_active=True),
        FraudRule(rule_id="R004", rule_name="High Claim Amount Anomaly", description="Flags claim amounts >= 2.2x procedure benchmark average.", category="FINANCIAL", severity="HIGH", is_active=True),
        FraudRule(rule_id="R005", rule_name="Coverage Limit Violation", description="Flags claim amounts exceeding max policy coverage or per-claim limits.", category="LIMIT", severity="CRITICAL", is_active=True),
        FraudRule(rule_id="R006", rule_name="Unusual Hospitalization Duration", description="Flags hospital stay >= 2.5x expected procedure benchmark.", category="CLINICAL", severity="MEDIUM", is_active=True),
        FraudRule(rule_id="R007", rule_name="Out-of-Network High Risk Provider", description="Flags out-of-network hospital billing with high risk index.", category="PROVIDER", severity="HIGH", is_active=True),
        FraudRule(rule_id="R008", rule_name="Rapid Readmission Anomaly", description="Flags readmission within 14 days of discharge for similar diagnosis.", category="READMISSION", severity="HIGH", is_active=True),
    ]
    existing_rule_ids = {r[0] for r in db.query(FraudRule.rule_id).all()}
    for r in standard_rules:
        if r.rule_id not in existing_rule_ids:
            db.add(r)
    db.commit()

    # 1. Generate Providers
    providers = []
    for i in range(1, providers_cnt + 1):
        p_id = f"PRV{i:03d}"
        h_name = random.choice(HOSPITAL_NAMES) + (f" ({random.choice(CITIES)})" if i > 15 else "")
        city = random.choice(CITIES)
        h_type = random.choice(HOSPITAL_TYPES)
        spec = random.choice(SPECIALIZATIONS)
        net_status = "OUT_OF_NETWORK" if random.random() < 0.15 else "IN_NETWORK"
        risk_score = round(random.uniform(5.0, 35.0), 1) if net_status == "IN_NETWORK" else round(random.uniform(30.0, 75.0), 1)

        provider = Provider(
            provider_id=p_id,
            hospital_name=h_name,
            city=city,
            hospital_type=h_type,
            specialization=spec,
            network_status=net_status,
            provider_risk_score=risk_score
        )
        providers.append(provider)
        db.add(provider)
    db.commit()

    # 2. Generate Patients & Policies
    patients = []
    policies = []
    
    for i in range(1, patients_cnt + 1):
        pat_id = f"PAT{i:04d}"
        pol_id = f"POL{i:04d}"
        age = random.randint(21, 75)
        gender = random.choice(["Male", "Female"])
        city = random.choice(CITIES)
        occ = random.choice(OCCUPATIONS)
        pol_type = "Senior" if age >= 60 else random.choice(["Individual", "Family", "Corporate"])
        
        # Policy Financials
        cov_amt = 300000.0 if pol_type == "Individual" else (500000.0 if pol_type == "Corporate" else (750000.0 if pol_type == "Family" else 400000.0))
        prem = cov_amt * random.uniform(0.025, 0.045)
        deduct = 5000.0 if pol_type == "Corporate" else 10000.0
        
        p_start = "2025-01-01"
        p_end = "2026-12-31"

        patient = Patient(
            patient_id=pat_id,
            age=age,
            gender=gender,
            city=city,
            occupation_category=occ,
            policy_id=pol_id,
            policy_start_date=p_start,
            policy_end_date=p_end
        )

        policy = Policy(
            policy_id=pol_id,
            patient_id=pat_id,
            policy_type=pol_type,
            coverage_amount=cov_amt,
            premium=round(prem, 2),
            deductible=deduct,
            policy_start_date=p_start,
            policy_end_date=p_end,
            coverage_status="ACTIVE",
            hospitalization_limit=cov_amt * 0.8,
            room_rent_limit=cov_amt * 0.02,
            claim_limit=cov_amt * 0.9
        )

        patients.append(patient)
        policies.append(policy)
        db.add(patient)
        db.add(policy)

    db.commit()

    # Maps for easy lookup
    patients_map = {p.patient_id: p for p in patients}
    policies_map = {p.policy_id: p for p in policies}
    providers_map = {p.provider_id: p for p in providers}

    # 3. Generate Claims (Normal & Anomalous)
    claims = []
    base_start_date = datetime.date(2025, 3, 1)
    
    for i in range(1, claims_cnt + 1):
        claim_id = f"CLM{i:05d}"
        patient = random.choice(patients)
        policy = policies_map[patient.policy_id]
        provider = random.choice(providers)

        proc_name, proc_meta = random.choice(list(PROCEDURES_BENCHMARKS.items()))
        
        # Date generation
        random_days = random.randint(0, 340)
        adm_date = base_start_date + datetime.timedelta(days=random_days)
        duration = max(1, proc_meta["duration"] + random.randint(-1, 2))
        dis_date = adm_date + datetime.timedelta(days=duration)
        sub_date = dis_date + datetime.timedelta(days=random.randint(1, 5))

        adm_str = adm_date.strftime("%Y-%m-%d")
        dis_str = dis_date.strftime("%Y-%m-%d")
        sub_str = sub_date.strftime("%Y-%m-%d")

        is_anomaly = random.random() < anomaly_rate
        anomaly_type = None

        if not is_anomaly:
            # Normal Claim
            variation = random.uniform(0.85, 1.25)
            claim_amt = round(proc_meta["base_cost"] * variation, 2)
            status = random.choice(["APPROVED", "APPROVED", "APPROVED", "UNDER_REVIEW", "SUBMITTED"])
            app_amt = claim_amt if status == "APPROVED" else 0.0
            rej_amt = 0.0
        else:
            # Synthetic Anomalous Claim Types
            anomaly_case = random.choice([
                "HIGH_AMOUNT_DEVIATION",
                "DUPLICATE_CLAIM",
                "EXCESSIVE_FREQUENCY",
                "EXPIRED_POLICY",
                "COVERAGE_EXCEEDED"
            ])
            anomaly_type = anomaly_case

            if anomaly_case == "HIGH_AMOUNT_DEVIATION":
                claim_amt = round(proc_meta["base_cost"] * random.uniform(2.8, 4.5), 2)
                status = random.choice(["UNDER_REVIEW", "INVESTIGATION", "SUBMITTED"])
                app_amt = 0.0
                rej_amt = 0.0
            elif anomaly_case == "EXPIRED_POLICY":
                # Admission after policy expiration
                exp_date = datetime.date(2027, 2, 10)
                adm_str = exp_date.strftime("%Y-%m-%d")
                dis_str = (exp_date + datetime.timedelta(days=3)).strftime("%Y-%m-%d")
                sub_str = (exp_date + datetime.timedelta(days=5)).strftime("%Y-%m-%d")
                claim_amt = round(proc_meta["base_cost"] * 1.2, 2)
                status = "REJECTED"
                app_amt = 0.0
                rej_amt = claim_amt
            elif anomaly_case == "COVERAGE_EXCEEDED":
                claim_amt = round(policy.coverage_amount * random.uniform(1.2, 1.8), 2)
                status = "UNDER_REVIEW"
                app_amt = 0.0
                rej_amt = 0.0
            else:
                claim_amt = round(proc_meta["base_cost"] * random.uniform(1.8, 2.5), 2)
                status = "INVESTIGATION"
                app_amt = 0.0
                rej_amt = 0.0

        claim = Claim(
            claim_id=claim_id,
            patient_id=patient.patient_id,
            policy_id=policy.policy_id,
            provider_id=provider.provider_id,
            admission_date=adm_str,
            discharge_date=dis_str,
            diagnosis=proc_meta["diagnosis"],
            treatment=proc_meta["treatment"],
            procedure=proc_name,
            claim_amount=claim_amt,
            approved_amount=app_amt,
            rejected_amount=rej_amt,
            claim_status=status,
            submission_date=sub_str,
            is_synthetic_anomaly=is_anomaly,
            anomaly_type=anomaly_type
        )
        claims.append(claim)
        db.add(claim)

    db.commit()
    logger.info(f"Generated {len(claims)} claims ({sum(1 for c in claims if c.is_synthetic_anomaly)} synthetic anomalies).")

    # 4. Train ML Engine on generated dataset
    ml_engine.fit(claims, patients_map, policies_map, providers_map)

    # 5. Evaluate Rules & ML Scores for all Claims
    for claim in claims:
        patient = patients_map[claim.patient_id]
        policy = policies_map[claim.policy_id]
        provider = providers_map[claim.provider_id]

        p_claims = [c for c in claims if c.patient_id == claim.patient_id]
        proc_benchmark = PROCEDURES_BENCHMARKS.get(claim.procedure, {}).get("base_cost", 85000.0)

        # Rule evaluation
        rule_evals = RulesEngine.evaluate_claim(claim, patient, policy, provider, p_claims, proc_benchmark)
        
        for r_ev in rule_evals:
            rr = RuleResult(
                claim_id=claim.claim_id,
                rule_id=r_ev["rule_id"],
                rule_name=r_ev["rule_name"],
                triggered=r_ev["triggered"],
                severity=r_ev["severity"],
                explanation=r_ev["explanation"]
            )
            db.add(rr)

        # ML Prediction
        ml_res = ml_engine.predict_claim(claim, patient, policy, provider, p_claims, claims)
        
        ml_pred = MLPrediction(
            claim_id=claim.claim_id,
            isolation_forest_score=ml_res["isolation_forest_score"],
            isolation_forest_status=ml_res["isolation_forest_status"],
            classification_risk_prob=ml_res["supervised_risk_prob"],
            predicted_level=ml_res["isolation_forest_status"],
            shap_features_json=ml_res["feature_impacts"]
        )
        db.add(ml_pred)

        # Risk Score Calculation
        overall_score, risk_lvl, breakdown = ml_engine.compute_hybrid_risk_score(
            rule_evals, ml_res, claim, policy
        )
        
        investigation_summary = ml_engine.generate_investigation_summary(claim, rule_evals, overall_score, risk_lvl)

        rs = RiskScore(
            claim_id=claim.claim_id,
            overall_score=overall_score,
            risk_level=risk_lvl,
            amount_anomaly_score=breakdown["amount_anomaly"],
            claim_frequency_score=breakdown["claim_frequency"],
            provider_pattern_score=breakdown["provider_pattern"],
            policy_consistency_score=breakdown["policy_consistency"],
            ml_anomaly_score=breakdown["ml_anomaly"],
            explanation_text=investigation_summary,
            breakdown_json=breakdown
        )
        db.add(rs)

        # Generate Alerts for High / Critical Claims
        if overall_score >= 70.0:
            alert = Alert(
                claim_id=claim.claim_id,
                alert_type="HIGH_RISK_CLAIM",
                title=f"High Risk Claim Detected ({claim.claim_id})",
                message=f"Claim amount ₹{claim.claim_amount:,.2f} scored {overall_score}/100 ({risk_lvl}). Requires operational review.",
                severity="HIGH" if overall_score < 85 else "CRITICAL",
                is_resolved=False
            )
            db.add(alert)

        # Audit Log
        audit = AuditLog(
            claim_id=claim.claim_id,
            user_id="SYSTEM_AUTO",
            action="INITIAL_SUBMISSION_ANALYSIS",
            previous_status=None,
            new_status=claim.claim_status,
            reason="Synthetic claim intake & AI risk scoring completed."
        )
        db.add(audit)

    db.commit()
    logger.info("All synthetic claims, rules, ML predictions, risk scores, and audit logs seeded successfully.")

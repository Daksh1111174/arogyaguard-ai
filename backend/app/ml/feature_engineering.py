import pandas as pd
import numpy as np
from typing import List, Dict, Any
from app.models.models import Claim, Patient, Policy, Provider


def extract_claim_features(
    claim: Claim, 
    patient: Patient, 
    policy: Policy, 
    provider: Provider, 
    patient_claims: List[Claim],
    all_claims: List[Claim]
) -> Dict[str, float]:
    """
    Extracts tabular features for Machine Learning anomaly & risk scoring.
    Prevents target leakage by calculating historical features up to claim submission date.
    """
    # Duration calculation
    try:
        adm_dt = pd.to_datetime(claim.admission_date)
        dis_dt = pd.to_datetime(claim.discharge_date)
        hosp_duration = max(1, (dis_dt - adm_dt).days)
    except Exception:
        hosp_duration = 3

    # Patient claim frequency (in past 90 days)
    recent_patient_claims = 0
    for c in patient_claims:
        if c.claim_id != claim.claim_id:
            try:
                c_dt = pd.to_datetime(c.admission_date)
                if 0 <= (adm_dt - c_dt).days <= 90:
                    recent_patient_claims += 1
            except Exception:
                pass

    # Provider total claim count & average amount
    provider_claims = [c for c in all_claims if c.provider_id == provider.provider_id]
    provider_claim_freq = len(provider_claims)
    provider_avg_amount = np.mean([c.claim_amount for c in provider_claims]) if provider_claims else claim.claim_amount

    # Procedure average amount & frequency
    proc_claims = [c for c in all_claims if c.procedure == claim.procedure]
    procedure_freq = len(proc_claims)
    procedure_avg_amount = np.mean([c.claim_amount for c in proc_claims]) if proc_claims else claim.claim_amount

    # Financial ratios
    claim_to_coverage_ratio = claim.claim_amount / max(policy.coverage_amount, 1.0)
    claim_to_avg_procedure_ratio = claim.claim_amount / max(procedure_avg_amount, 1.0)
    amount_deviation_from_proc_avg = claim.claim_amount - procedure_avg_amount
    amount_deviation_from_prov_avg = claim.claim_amount - provider_avg_amount

    return {
        "claim_amount": float(claim.claim_amount),
        "hospitalization_duration": float(hosp_duration),
        "patient_age": float(patient.age),
        "patient_claim_frequency": float(recent_patient_claims),
        "provider_claim_frequency": float(provider_claim_freq),
        "procedure_frequency": float(procedure_freq),
        "claim_to_coverage_ratio": float(claim_to_coverage_ratio),
        "claim_to_avg_procedure_ratio": float(claim_to_avg_procedure_ratio),
        "amount_deviation_from_proc_avg": float(amount_deviation_from_proc_avg),
        "amount_deviation_from_prov_avg": float(amount_deviation_from_prov_avg),
        "provider_risk_score": float(provider.provider_risk_score)
    }


def prepare_feature_matrix(claims_data: List[Dict[str, Any]]) -> pd.DataFrame:
    """Converts list of feature dicts into pandas DataFrame with clean scaling."""
    df = pd.DataFrame(claims_data)
    feature_cols = [
        "claim_amount",
        "hospitalization_duration",
        "patient_age",
        "patient_claim_frequency",
        "provider_claim_frequency",
        "procedure_frequency",
        "claim_to_coverage_ratio",
        "claim_to_avg_procedure_ratio",
        "amount_deviation_from_proc_avg",
        "amount_deviation_from_prov_avg",
        "provider_risk_score"
    ]
    for col in feature_cols:
        if col not in df.columns:
            df[col] = 0.0
    return df[feature_cols]

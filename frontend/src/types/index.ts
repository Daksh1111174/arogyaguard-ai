export interface Patient {
  patient_id: string;
  age: number;
  gender: string;
  city: string;
  occupation_category: string;
  policy_id?: string;
  policy_start_date?: string;
  policy_end_date?: string;
  created_at?: string;
}

export interface Policy {
  policy_id: string;
  patient_id: string;
  policy_type: string;
  coverage_amount: number;
  premium: number;
  deductible: number;
  policy_start_date: string;
  policy_end_date: string;
  coverage_status: string;
  hospitalization_limit: number;
  room_rent_limit: number;
  claim_limit: number;
  created_at?: string;
}

export interface Provider {
  provider_id: string;
  hospital_name: string;
  city: string;
  hospital_type: string;
  specialization: string;
  network_status: string;
  provider_risk_score: number;
  total_claims?: number;
  total_claimed_value?: number;
  high_risk_claims?: number;
  created_at?: string;
}

export interface RuleResult {
  id?: number;
  rule_id: string;
  rule_name: string;
  triggered: boolean;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  explanation: string;
}

export interface FraudRule {
  rule_id: string;
  rule_name: string;
  description: string;
  category: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  is_active: boolean;
  trigger_count?: number;
}

export interface RiskScore {
  overall_score: number;
  risk_level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  amount_anomaly_score: number;
  claim_frequency_score: number;
  provider_pattern_score: number;
  policy_consistency_score: number;
  ml_anomaly_score: number;
  explanation_text?: string;
  breakdown_json?: Record<string, number>;
}

export interface MLPrediction {
  isolation_forest_score: number;
  isolation_forest_status: string;
  classification_risk_prob: number;
  predicted_level: string;
  shap_features_json?: Record<string, number>;
}

export interface Claim {
  claim_id: string;
  patient_id: string;
  policy_id: string;
  provider_id: string;
  admission_date: string;
  discharge_date: string;
  diagnosis: string;
  treatment: string;
  procedure: string;
  claim_amount: number;
  approved_amount: number;
  rejected_amount: number;
  claim_status: 'SUBMITTED' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED' | 'MORE_INFORMATION' | 'INVESTIGATION';
  submission_date: string;
  is_synthetic_anomaly: boolean;
  anomaly_type?: string;
  
  patient?: Patient;
  policy?: Policy;
  provider?: Provider;
  risk_score?: RiskScore;
  rule_results?: RuleResult[];
  ml_prediction?: MLPrediction;
}

export interface ClaimValidationResult {
  claim_id: string;
  is_valid: boolean;
  validation_errors: string[];
  policy_status: string;
  coverage_available: number;
  deductible_remaining: number;
  validation_timestamp: string;
}

export interface DashboardOverview {
  total_claims: number;
  pending_claims: number;
  approved_claims: number;
  rejected_claims: number;
  investigation_claims: number;
  total_claimed_amount: number;
  total_approved_amount: number;
  potential_anomaly_amount: number;
  high_risk_claims_count: number;
  average_processing_time_hours: number;
  risk_distribution: Record<string, number>;
  top_anomalies: Claim[];
  top_risky_providers: Array<{
    provider_id: string;
    hospital_name: string;
    city: string;
    provider_risk_score: number;
    total_claims: number;
    total_val: number;
    high_risk_claims: number;
  }>;
  monthly_trends: Array<{
    month: string;
    total_claims: number;
    claimed_val: number;
    approved_val: number;
  }>;
}

export interface FinancialAnalytics {
  total_claims: number;
  total_claimed_amount: number;
  total_approved_amount: number;
  total_rejected_amount: number;
  average_claim_amount: number;
  approval_rate: number;
  rejection_rate: number;
  investigation_rate: number;
  high_risk_exposure_amount: number;
  loss_ratio_percent?: number;
  earned_premium?: number;
  rejected_savings?: number;
  loss_ratio_status?: 'HEALTHY' | 'WARNING' | 'CRITICAL';
  policy_breakdown?: Array<{ policy_type: string; claims_count: number; total_claimed: number; total_approved: number }>;
  monthly_costs: any[];
  provider_costs: any[];
  policy_type_breakdown: Array<{
    policy_type: string;
    claims_count: number;
    total_claimed: number;
    total_approved: number;
  }>;
}

export interface ModelPerformance {
  model_name: string;
  accuracy: number;
  precision: number;
  recall: number;
  f1_score: number;
  roc_auc: number;
  pr_auc: number;
  confusion_matrix: number[][];
  feature_importance: Record<string, number>;
}

export interface AuditLog {
  id: number;
  claim_id: string;
  user_id: string;
  action: string;
  previous_status?: string;
  new_status?: string;
  reason?: string;
  timestamp: string;
}

export interface Alert {
  id: number;
  claim_id?: string;
  alert_type: string;
  title: string;
  message: string;
  severity: string;
  is_resolved: boolean;
  created_at: string;
}

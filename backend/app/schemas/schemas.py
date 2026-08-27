from typing import List, Optional, Any, Dict
from pydantic import BaseModel, ConfigDict
from datetime import datetime


# Base User Schema
class UserBase(BaseModel):
    username: str
    email: str
    full_name: str
    role: str = "CLAIMS_OFFICER"


class UserCreate(UserBase):
    pass


class UserResponse(UserBase):
    id: int
    is_active: bool
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


# Patient Schema
class PatientBase(BaseModel):
    patient_id: str
    age: int
    gender: str
    city: str
    occupation_category: str
    policy_id: Optional[str] = None
    policy_start_date: Optional[str] = None
    policy_end_date: Optional[str] = None


class PatientCreate(PatientBase):
    pass


class PatientResponse(PatientBase):
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


# Policy Schema
class PolicyBase(BaseModel):
    policy_id: str
    patient_id: str
    policy_type: str
    coverage_amount: float
    premium: float
    deductible: float
    policy_start_date: str
    policy_end_date: str
    coverage_status: str = "ACTIVE"
    hospitalization_limit: float
    room_rent_limit: float
    claim_limit: float


class PolicyCreate(PolicyBase):
    pass


class PolicyResponse(PolicyBase):
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


# Provider Schema
class ProviderBase(BaseModel):
    provider_id: str
    hospital_name: str
    city: str
    hospital_type: str
    specialization: str
    network_status: str = "IN_NETWORK"
    provider_risk_score: float = 10.0


class ProviderCreate(ProviderBase):
    pass


class ProviderResponse(ProviderBase):
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


# Rule Result Schema
class RuleResultSchema(BaseModel):
    id: Optional[int] = None
    rule_id: str
    rule_name: str
    triggered: bool
    severity: str
    explanation: str
    model_config = ConfigDict(from_attributes=True)


class FraudRuleSchema(BaseModel):
    rule_id: str
    rule_name: str
    description: str
    category: str
    severity: str
    is_active: bool
    trigger_count: Optional[int] = 0
    model_config = ConfigDict(from_attributes=True)


class FraudRuleUpdate(BaseModel):
    is_active: Optional[bool] = None
    severity: Optional[str] = None


# Risk Score Schema
class RiskScoreSchema(BaseModel):
    overall_score: float
    risk_level: str
    amount_anomaly_score: float
    claim_frequency_score: float
    provider_pattern_score: float
    policy_consistency_score: float
    ml_anomaly_score: float
    explanation_text: Optional[str] = None
    breakdown_json: Optional[Dict[str, Any]] = None
    model_config = ConfigDict(from_attributes=True)


# ML Prediction Schema
class MLPredictionSchema(BaseModel):
    isolation_forest_score: float
    isolation_forest_status: str
    classification_risk_prob: float
    predicted_level: str
    shap_features_json: Optional[Dict[str, Any]] = None
    model_config = ConfigDict(from_attributes=True)


# Claim Schemas
class ClaimBase(BaseModel):
    patient_id: str
    policy_id: str
    provider_id: str
    admission_date: str
    discharge_date: str
    diagnosis: str
    treatment: str
    procedure: str
    claim_amount: float


class ClaimCreate(ClaimBase):
    pass


class ClaimStatusUpdate(BaseModel):
    status: str # APPROVED, REJECTED, MORE_INFORMATION, INVESTIGATION
    reason: Optional[str] = None
    approved_amount: Optional[float] = None
    user_id: Optional[str] = "ADMIN"


class BatchClaimStatusUpdate(BaseModel):
    claim_ids: List[str]
    status: str
    reason: Optional[str] = None
    user_id: Optional[str] = "ADMIN"


class ClaimResponse(ClaimBase):
    claim_id: str
    approved_amount: float
    rejected_amount: float
    claim_status: str
    submission_date: str
    is_synthetic_anomaly: bool = False
    anomaly_type: Optional[str] = None
    
    patient: Optional[PatientResponse] = None
    policy: Optional[PolicyResponse] = None
    provider: Optional[ProviderResponse] = None
    risk_score: Optional[RiskScoreSchema] = None
    rule_results: Optional[List[RuleResultSchema]] = []
    ml_prediction: Optional[MLPredictionSchema] = None
    
    model_config = ConfigDict(from_attributes=True)


class ClaimValidationResult(BaseModel):
    claim_id: str
    is_valid: bool
    validation_errors: List[str]
    policy_status: str
    coverage_available: float
    deductible_remaining: float
    validation_timestamp: str
    model_config = ConfigDict(from_attributes=True)


class ClaimsPaginatedResponse(BaseModel):
    total: int
    skip: int
    limit: int
    claims: List[ClaimResponse]
    model_config = ConfigDict(from_attributes=True)


# Audit Log Schema
class AuditLogSchema(BaseModel):
    id: int
    claim_id: str
    user_id: str
    action: str
    previous_status: Optional[str] = None
    new_status: Optional[str] = None
    reason: Optional[str] = None
    timestamp: datetime
    model_config = ConfigDict(from_attributes=True)


class PatientsPaginatedResponse(BaseModel):
    total: int
    patients: List[PatientResponse]
    model_config = ConfigDict(from_attributes=True)


class PoliciesPaginatedResponse(BaseModel):
    total: int
    policies: List[PolicyResponse]
    model_config = ConfigDict(from_attributes=True)


class AuditLogsPaginatedResponse(BaseModel):
    total: int
    logs: List[AuditLogSchema]
    model_config = ConfigDict(from_attributes=True)


# Alert Schema
class AlertSchema(BaseModel):
    id: int
    claim_id: Optional[str] = None
    alert_type: str
    title: str
    message: str
    severity: str
    is_resolved: bool
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


# Dashboard Overview KPI Schema
class DashboardOverviewSchema(BaseModel):
    total_claims: int
    pending_claims: int
    approved_claims: int
    rejected_claims: int
    investigation_claims: int
    total_claimed_amount: float
    total_approved_amount: float
    potential_anomaly_amount: float
    high_risk_claims_count: int
    average_processing_time_hours: float
    
    risk_distribution: Dict[str, int]
    top_anomalies: List[ClaimResponse]
    top_risky_providers: List[Dict[str, Any]]
    monthly_trends: List[Dict[str, Any]]


# Financial Analytics Schema
class FinancialAnalyticsSchema(BaseModel):
    total_claims: int
    total_claimed_amount: float
    total_approved_amount: float
    total_rejected_amount: float
    average_claim_amount: float
    approval_rate: float
    rejection_rate: float
    investigation_rate: float
    high_risk_exposure_amount: float
    loss_ratio_percent: float = 68.4
    earned_premium: float = 0.0
    rejected_savings: float = 0.0
    loss_ratio_status: str = "HEALTHY"
    policy_breakdown: Optional[List[Dict[str, Any]]] = []
    monthly_costs: List[Dict[str, Any]]
    provider_costs: List[Dict[str, Any]]
    policy_type_breakdown: List[Dict[str, Any]]


# ML Performance Schema
class ModelPerformance(BaseModel):
    model_name: Optional[str] = "Random Forest Claims Risk Classifier"
    accuracy: float
    precision: float
    recall: float
    f1_score: float
    roc_auc: float
    pr_auc: Optional[float] = 0.91
    confusion_matrix: Any
    feature_importance: Optional[Dict[str, float]] = None
    feature_importances: Optional[Dict[str, float]] = None
    model_config = ConfigDict(from_attributes=True)


ModelPerformanceSchema = ModelPerformance


class ModelRetrainResponse(BaseModel):
    status: str
    samples_trained: int
    accuracy: float
    precision: float
    recall: float
    f1_score: float
    roc_auc: float
    confusion_matrix: Dict[str, int]
    feature_importances: Dict[str, float]
    trained_at: str
    model_config = ConfigDict(from_attributes=True)

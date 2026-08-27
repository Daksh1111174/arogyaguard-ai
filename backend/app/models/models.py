import datetime
from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Text, JSON
from sqlalchemy.orm import relationship
from app.core.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, index=True, nullable=False)
    email = Column(String(100), unique=True, index=True, nullable=False)
    full_name = Column(String(100), nullable=False)
    role = Column(String(30), default="CLAIMS_OFFICER") # ADMIN, CLAIMS_OFFICER, INVESTIGATOR, ANALYST, VIEWER
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)


class Patient(Base):
    __tablename__ = "patients"

    patient_id = Column(String(50), primary_key=True, index=True)
    age = Column(Integer, nullable=False)
    gender = Column(String(20), nullable=False)
    city = Column(String(100), nullable=False)
    occupation_category = Column(String(100), nullable=False)
    policy_id = Column(String(50), nullable=True)
    policy_start_date = Column(String(20), nullable=True)
    policy_end_date = Column(String(20), nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    # Relationships
    claims = relationship("Claim", back_populates="patient")


class Policy(Base):
    __tablename__ = "policies"

    policy_id = Column(String(50), primary_key=True, index=True)
    patient_id = Column(String(50), ForeignKey("patients.patient_id"), nullable=False)
    policy_type = Column(String(50), nullable=False) # Individual, Family, Senior, Corporate
    coverage_amount = Column(Float, nullable=False)
    premium = Column(Float, nullable=False)
    deductible = Column(Float, nullable=False)
    policy_start_date = Column(String(20), nullable=False)
    policy_end_date = Column(String(20), nullable=False)
    coverage_status = Column(String(30), default="ACTIVE")
    hospitalization_limit = Column(Float, nullable=False)
    room_rent_limit = Column(Float, nullable=False)
    claim_limit = Column(Float, nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    # Relationships
    claims = relationship("Claim", back_populates="policy")


class Provider(Base):
    __tablename__ = "providers"

    provider_id = Column(String(50), primary_key=True, index=True)
    hospital_name = Column(String(150), nullable=False)
    city = Column(String(100), nullable=False)
    hospital_type = Column(String(50), nullable=False) # Multi-specialty, General, Super-specialty, Clinic
    specialization = Column(String(100), nullable=False)
    network_status = Column(String(30), default="IN_NETWORK") # IN_NETWORK, OUT_OF_NETWORK, PENDING
    provider_risk_score = Column(Float, default=10.0) # 0 to 100
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    # Relationships
    claims = relationship("Claim", back_populates="provider")


class Claim(Base):
    __tablename__ = "claims"

    claim_id = Column(String(50), primary_key=True, index=True)
    patient_id = Column(String(50), ForeignKey("patients.patient_id"), nullable=False)
    policy_id = Column(String(50), ForeignKey("policies.policy_id"), nullable=False)
    provider_id = Column(String(50), ForeignKey("providers.provider_id"), nullable=False)
    admission_date = Column(String(20), nullable=False)
    discharge_date = Column(String(20), nullable=False)
    diagnosis = Column(String(150), nullable=False)
    treatment = Column(String(150), nullable=False)
    procedure = Column(String(150), nullable=False)
    claim_amount = Column(Float, nullable=False)
    approved_amount = Column(Float, default=0.0)
    rejected_amount = Column(Float, default=0.0)
    claim_status = Column(String(30), default="SUBMITTED") # SUBMITTED, UNDER_REVIEW, APPROVED, REJECTED, MORE_INFORMATION, INVESTIGATION
    submission_date = Column(String(20), nullable=False)
    
    # Synthetic Anomaly Demarcation
    is_synthetic_anomaly = Column(Boolean, default=False)
    anomaly_type = Column(String(100), nullable=True)

    # Relationships
    patient = relationship("Patient", back_populates="claims")
    policy = relationship("Policy", back_populates="claims")
    provider = relationship("Provider", back_populates="claims")
    risk_score = relationship("RiskScore", back_populates="claim", uselist=False)
    rule_results = relationship("RuleResult", back_populates="claim")
    ml_prediction = relationship("MLPrediction", back_populates="claim", uselist=False)
    audit_logs = relationship("AuditLog", back_populates="claim")
    alerts = relationship("Alert", back_populates="claim")


class RiskScore(Base):
    __tablename__ = "risk_scores"

    id = Column(Integer, primary_key=True, index=True)
    claim_id = Column(String(50), ForeignKey("claims.claim_id"), unique=True, nullable=False)
    overall_score = Column(Float, nullable=False) # 0 to 100
    risk_level = Column(String(20), nullable=False) # LOW, MEDIUM, HIGH, CRITICAL
    
    # Breakdown scores
    amount_anomaly_score = Column(Float, default=0.0)
    claim_frequency_score = Column(Float, default=0.0)
    provider_pattern_score = Column(Float, default=0.0)
    policy_consistency_score = Column(Float, default=0.0)
    ml_anomaly_score = Column(Float, default=0.0)
    
    explanation_text = Column(Text, nullable=True)
    breakdown_json = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    # Relationships
    claim = relationship("Claim", back_populates="risk_score")


class FraudRule(Base):
    __tablename__ = "fraud_rules"

    rule_id = Column(String(50), primary_key=True, index=True)
    rule_name = Column(String(100), nullable=False)
    description = Column(Text, nullable=False)
    category = Column(String(50), nullable=False)
    severity = Column(String(20), nullable=False) # LOW, MEDIUM, HIGH, CRITICAL
    is_active = Column(Boolean, default=True)


class RuleResult(Base):
    __tablename__ = "rule_results"

    id = Column(Integer, primary_key=True, index=True)
    claim_id = Column(String(50), ForeignKey("claims.claim_id"), nullable=False)
    rule_id = Column(String(50), nullable=False)
    rule_name = Column(String(100), nullable=False)
    triggered = Column(Boolean, default=False)
    severity = Column(String(20), nullable=False)
    explanation = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    # Relationships
    claim = relationship("Claim", back_populates="rule_results")


class MLPrediction(Base):
    __tablename__ = "ml_predictions"

    id = Column(Integer, primary_key=True, index=True)
    claim_id = Column(String(50), ForeignKey("claims.claim_id"), unique=True, nullable=False)
    isolation_forest_score = Column(Float, nullable=False) # 0 to 1
    isolation_forest_status = Column(String(50), nullable=False) # NORMAL, SUSPICIOUS, HIGH ANOMALY
    classification_risk_prob = Column(Float, nullable=False) # 0 to 1
    predicted_level = Column(String(20), nullable=False)
    shap_features_json = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    # Relationships
    claim = relationship("Claim", back_populates="ml_prediction")


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    claim_id = Column(String(50), ForeignKey("claims.claim_id"), nullable=False)
    user_id = Column(String(50), default="SYSTEM_ADMIN")
    action = Column(String(100), nullable=False)
    previous_status = Column(String(50), nullable=True)
    new_status = Column(String(50), nullable=True)
    reason = Column(Text, nullable=True)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)

    # Relationships
    claim = relationship("Claim", back_populates="audit_logs")


class Alert(Base):
    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, index=True)
    claim_id = Column(String(50), ForeignKey("claims.claim_id"), nullable=True)
    alert_type = Column(String(50), nullable=False)
    title = Column(String(150), nullable=False)
    message = Column(Text, nullable=False)
    severity = Column(String(20), nullable=False) # LOW, MEDIUM, HIGH, CRITICAL
    is_resolved = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    # Relationships
    claim = relationship("Claim", back_populates="alerts")

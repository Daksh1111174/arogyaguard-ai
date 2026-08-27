# ArogyaGuard AI

### Healthcare Insurance Claims, Risk & Fraud Intelligence Platform

---

## Mandatory Ethical & Privacy Disclaimer

> **ArogyaGuard AI is an educational and analytical demonstration platform using synthetic data. AI-generated risk scores identify statistical anomalies and potential claim-review signals; they do not establish fraud or determine medical eligibility. Final claim decisions require authorized human review and applicable policy/legal procedures.**

---

## 1. Core Objective & Problem Statement

Healthcare insurance fraud, billing inflation, and duplicate claims cost insurance organizations billions annually. **ArogyaGuard AI** is a production-grade Data Science & ML Engineering demonstration system designed to process incoming claims, execute deterministic business rules, evaluate unsupervised Isolation Forest anomaly scores, calculate supervised ML risk probabilities, and present explainable AI (SHAP) feature contributions to operational claims officers.

```text
Patient -> Insurance Policy -> Hospital Treatment -> Claim Submission
                                                         ↓
                                                Claim Validation
                                                         ↓
                                               Deterministic Rules (R001-R005)
                                                         ↓
                                               Isolation Forest Anomaly
                                                         ↓
                                               Supervised Risk Model (RF)
                                                         ↓
                                               Hybrid Risk Score (0-100)
                                                         ↓
                                               SHAP Explainable AI Output
                                                         ↓
                                               Operational Human Review
                                       (Approve / Reject / Investigate)
```

---

## 2. Technology Stack

- **Backend**: Python 3.11+, FastAPI, Pydantic v2, Uvicorn, SQLAlchemy 2.0 (SQLite fallback & PostgreSQL ready)
- **Data Science & ML**: Pandas, NumPy, SciPy, Scikit-learn (Isolation Forest, Random Forest, Logistic Regression), SHAP
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons, Recharts
- **Testing & DevOps**: Pytest, Docker, Docker Compose

---

## 3. Key Architecture & Features

### A. Deterministic Business Rules Engine
- **Rule 1 (Policy Expired / Window Violation)**: Flags claims with admission dates outside active policy start/end dates.
- **Rule 2 (Duplicate Claim Pattern)**: Identifies similar procedure/provider submissions for the same patient within 7 days.
- **Rule 3 (Excessive Claim Frequency)**: Flags patients submitting $\ge 3$ claims within 30 days.
- **Rule 4 (High Claim Amount Anomaly)**: Detects claims exceeding $2.2\times$ procedure benchmark averages.
- **Rule 5 (Policy Limit Violation)**: Flags claims exceeding overall policy coverage or per-claim limits.

### B. Machine Learning Engine
- **Isolation Forest**: Unsupervised anomaly detection trained on claim amount, frequency, duration, provider claim volume, procedure cost ratios, and amount deviations.
- **Supervised Classifier**: Random Forest / Logistic Regression with class-weight balancing (`class_weight='balanced'`) to address class imbalance.
- **SHAP Explainability**: Decomposes individual claim risk into positive (risk-increasing) and negative (risk-reducing) feature contributions.

### C. Transparent Hybrid Risk Score (0 - 100)
$$ \text{Risk Score} = 0.35 \times (\text{Rule Score}) + 0.35 \times (\text{ML Anomaly Score}) + 0.30 \times (\text{Amount Score}) $$

Score Bands:
- **0 - 34**: `LOW RISK`
- **35 - 59**: `MEDIUM RISK`
- **60 - 79**: `HIGH RISK`
- **80 - 100**: `CRITICAL RISK`

---

## 4. Getting Started & Installation

### Option A: Local Development (SQLite Fallback - Default)

#### 1. Backend Setup
```bash
cd backend
python -m venv venv
# On Windows:
venv\Scripts\activate
# On Linux/macOS:
# source venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
FastAPI interactive API docs will be available at: `http://localhost:8000/docs`

#### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Vite React application will be available at: `http://localhost:5173`

---

### Option B: Docker Compose
```bash
docker compose up --build
```
- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:8000`

---

## 5. Running Automated Tests

Run the complete pytest suite (Rules Engine, ML Scoring, Synthetic Data Generator, FastAPI API Endpoints):
```bash
cd backend
pytest tests -v
```

---

## 6. REST API Endpoints

- `GET /api/dashboard/overview`: Operational KPIs, risk distribution, top anomalies, provider risk ranking
- `GET /api/claims`: Search, filter, and paginate claims
- `GET /api/claims/{claim_id}`: Full claim details, policy bounds, rule results, and SHAP explanations
- `POST /api/claims`: Submit new claim for AI evaluation
- `POST /api/claims/{claim_id}/status`: Approve, Reject, or Send claim to Investigation with audit reason
- `GET /api/analytics/financial`: Insurance financial metrics, approval/rejection rates
- `GET /api/models/performance`: Precision, Recall, F1, ROC-AUC, PR-AUC, Confusion Matrix

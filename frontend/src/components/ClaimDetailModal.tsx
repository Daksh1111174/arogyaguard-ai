import React, { useState } from 'react';
import { Claim } from '../types';
import { RiskBadge } from './RiskBadge';
import { SHAPExplanationView } from './SHAPExplanationView';
import { X, CheckCircle, XCircle, AlertCircle, HelpCircle, RefreshCw, FileText, User, Building, ShieldAlert, ShieldCheck } from 'lucide-react';

interface ClaimDetailModalProps {
  claim: Claim | null;
  onClose: () => void;
  onStatusUpdate: (claimId: string, status: string, reason: string, approvedAmount?: number) => void;
  onReanalyze: (claimId: string) => void;
}

export const ClaimDetailModal: React.FC<ClaimDetailModalProps> = ({
  claim,
  onClose,
  onStatusUpdate,
  onReanalyze
}) => {
  if (!claim) return null;

  const [decisionReason, setDecisionReason] = useState('');
  const [approvedAmtInput, setApprovedAmtInput] = useState<number>(claim.claim_amount);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAction = async (newStatus: string) => {
    if (!decisionReason.trim() && (newStatus === 'REJECTED' || newStatus === 'INVESTIGATION')) {
      alert('Please provide a mandatory operational review reason for rejection or investigation.');
      return;
    }
    setIsSubmitting(true);
    await onStatusUpdate(claim.claim_id, newStatus, decisionReason, approvedAmtInput);
    setIsSubmitting(false);
    onClose();
  };

  const risk = claim.risk_score;
  const rules = claim.rule_results || [];

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col">
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between sticky top-0 bg-slate-900 z-10">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-950 border border-cyan-800 text-cyan-400">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-bold text-slate-100">{claim.claim_id}</h2>
                <RiskBadge level={risk?.risk_level} score={risk?.overall_score} />
                <span className="px-2 py-0.5 rounded text-xs font-semibold bg-slate-800 text-slate-300">
                  {claim.claim_status}
                </span>
                {claim.is_synthetic_anomaly && (
                  <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-purple-950 text-purple-300 border border-purple-800">
                    Synthetic Anomaly: {claim.anomaly_type}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-1">Submitted on {claim.submission_date}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onReanalyze(claim.claim_id)}
              className="p-2 text-slate-400 hover:text-cyan-400 hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-1.5 text-xs font-medium"
              title="Re-run AI & Rule analysis"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Re-analyze</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Content */}
        <div className="p-6 space-y-6 flex-1">
          {/* Claim Workflow Stepper Bar */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Claim Workflow State Progress</div>
            <div className="flex items-center justify-between text-xs pt-1">
              <div className="flex items-center gap-1.5 font-medium text-emerald-400">
                <span className="w-5 h-5 rounded-full bg-emerald-950 border border-emerald-500 flex items-center justify-center font-bold text-[10px]">1</span>
                <span>Submitted</span>
              </div>
              <div className="h-0.5 flex-1 bg-emerald-500/40 mx-2" />
              <div className="flex items-center gap-1.5 font-medium text-cyan-400">
                <span className="w-5 h-5 rounded-full bg-cyan-950 border border-cyan-500 flex items-center justify-center font-bold text-[10px]">2</span>
                <span>Validation</span>
              </div>
              <div className="h-0.5 flex-1 bg-cyan-500/40 mx-2" />
              <div className="flex items-center gap-1.5 font-medium text-purple-400">
                <span className="w-5 h-5 rounded-full bg-purple-950 border border-purple-500 flex items-center justify-center font-bold text-[10px]">3</span>
                <span>AI Scoring</span>
              </div>
              <div className="h-0.5 flex-1 bg-purple-500/40 mx-2" />
              <div className={`flex items-center gap-1.5 font-medium ${claim.claim_status === 'APPROVED' ? 'text-emerald-400' : claim.claim_status === 'REJECTED' ? 'text-red-400' : 'text-amber-400'}`}>
                <span className="w-5 h-5 rounded-full bg-slate-900 border border-current flex items-center justify-center font-bold text-[10px]">4</span>
                <span>{claim.claim_status}</span>
              </div>
            </div>
          </div>

          {/* Top Grid: Financials & Entities */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Financial Overview */}
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Claim Financials</div>
              <div className="text-2xl font-bold text-cyan-400">₹{claim.claim_amount.toLocaleString('en-IN')}</div>
              <div className="text-xs text-slate-400 flex justify-between pt-2 border-t border-slate-900">
                <span>Approved: <strong className="text-emerald-400">₹{claim.approved_amount.toLocaleString('en-IN')}</strong></span>
                <span>Rejected: <strong className="text-red-400">₹{claim.rejected_amount.toLocaleString('en-IN')}</strong></span>
              </div>
            </div>

            {/* Patient Info */}
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-cyan-400" /> Patient Info
              </div>
              <div className="text-sm font-semibold text-slate-200">{claim.patient_id}</div>
              <div className="text-xs text-slate-400 space-y-0.5">
                <div>Age / Gender: {claim.patient?.age || 'N/A'} / {claim.patient?.gender || 'N/A'}</div>
                <div>City: {claim.patient?.city || 'N/A'}</div>
              </div>
            </div>

            {/* Provider Info */}
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Building className="w-3.5 h-3.5 text-cyan-400" /> Hospital Provider
              </div>
              <div className="text-sm font-semibold text-slate-200">{claim.provider?.hospital_name || claim.provider_id}</div>
              <div className="text-xs text-slate-400 space-y-0.5">
                <div>Specialization: {claim.provider?.specialization || 'N/A'}</div>
                <div>Network: <span className="text-cyan-300 font-medium">{claim.provider?.network_status}</span></div>
              </div>
            </div>
          </div>

          {/* Procedure & Medical Summary */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Procedure & Medical Diagnosis</div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div>
                <span className="text-slate-500">Procedure:</span>
                <div className="font-semibold text-slate-200 mt-0.5">{claim.procedure}</div>
              </div>
              <div>
                <span className="text-slate-500">Diagnosis:</span>
                <div className="font-semibold text-slate-200 mt-0.5">{claim.diagnosis}</div>
              </div>
              <div>
                <span className="text-slate-500">Hospitalization Window:</span>
                <div className="font-semibold text-slate-200 mt-0.5">{claim.admission_date} to {claim.discharge_date}</div>
              </div>
            </div>
          </div>

          {/* AI Risk Score Breakdown */}
          {risk && (
            <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-cyan-400" /> AI Risk Breakdown Scorecard (0 - 100)
                </h3>
                <span className="text-sm font-mono font-bold text-cyan-400">Score: {risk.overall_score}/100</span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-center">
                <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold">Amount Anomaly</div>
                  <div className="text-lg font-bold text-amber-400 mt-1">{risk.amount_anomaly_score}</div>
                </div>
                <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold">Claim Frequency</div>
                  <div className="text-lg font-bold text-cyan-400 mt-1">{risk.claim_frequency_score}</div>
                </div>
                <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold">Provider Pattern</div>
                  <div className="text-lg font-bold text-purple-400 mt-1">{risk.provider_pattern_score}</div>
                </div>
                <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold">Policy Check</div>
                  <div className="text-lg font-bold text-red-400 mt-1">{risk.policy_consistency_score}</div>
                </div>
                <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold">ML Forest Anomaly</div>
                  <div className="text-lg font-bold text-emerald-400 mt-1">{risk.ml_anomaly_score}</div>
                </div>
              </div>

              {risk.explanation_text && (
                <div className="p-3 rounded-lg bg-slate-900/80 border border-cyan-900/40 text-xs text-cyan-200/90 leading-relaxed italic">
                  "{risk.explanation_text}"
                </div>
              )}
            </div>
          )}

          {/* Business Rules Matrix */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Deterministic Business Rules Evaluation
            </h3>
            <div className="space-y-2">
              {rules.map((r) => (
                <div
                  key={r.rule_id}
                  className={`p-3 rounded-xl border flex items-start justify-between text-xs transition-all ${
                    r.triggered
                      ? 'bg-red-950/40 border-red-500/40 text-red-200'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="font-semibold text-slate-200 flex items-center gap-2">
                      <span className="font-mono text-cyan-400">[{r.rule_id}]</span>
                      <span>{r.rule_name}</span>
                      <span className={`px-1.5 py-0.5 text-[10px] rounded ${r.triggered ? 'bg-red-900 text-red-300' : 'bg-slate-800 text-slate-400'}`}>
                        {r.triggered ? `TRIGGERED (${r.severity})` : 'PASSED'}
                      </span>
                    </div>
                    <p className="text-slate-400">{r.explanation}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* SHAP Explainability View */}
          <SHAPExplanationView shapFeatures={claim.ml_prediction?.shap_features_json} claimAmount={claim.claim_amount} />

          {/* Human-in-the-Loop Ethical AI Governance Disclaimer */}
          <div className="p-4 rounded-xl bg-slate-950 border border-cyan-900/40 text-xs flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <span className="font-bold text-cyan-300">Human-in-the-Loop AI Governance & Ethical Phrasing</span>
              <p className="text-slate-400 text-[11px]">
                AI risk scores and SHAP feature attributions indicate statistical anomaly likelihoods. Final insurance claim determinations remain strictly with authorized human claims reviewers.
              </p>
            </div>
          </div>

          {/* Operational Decision Action Drawer */}
          <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Operational Reviewer Decision & Action
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1 font-medium">Review Reason / Officer Notes:</label>
                <textarea
                  value={decisionReason}
                  onChange={(e) => setDecisionReason(e.target.value)}
                  placeholder="Enter required officer rationale before approving, rejecting, or escalating to investigation..."
                  className="w-full h-20 bg-slate-900 border border-slate-800 rounded-lg p-3 text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  onClick={() => handleAction('APPROVED')}
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <CheckCircle className="w-4 h-4" /> Approve Claim
                </button>

                <button
                  onClick={() => handleAction('REJECTED')}
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <XCircle className="w-4 h-4" /> Reject Claim
                </button>

                <button
                  onClick={() => handleAction('INVESTIGATION')}
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <AlertCircle className="w-4 h-4" /> Send to Investigation
                </button>

                <button
                  onClick={() => handleAction('MORE_INFORMATION')}
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <HelpCircle className="w-4 h-4" /> Request Info
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

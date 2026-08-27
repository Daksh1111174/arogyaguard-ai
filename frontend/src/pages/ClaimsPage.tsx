import React, { useState, useEffect } from 'react';
import { Claim } from '../types';
import { claimsApi } from '../services/api';
import { RiskBadge } from '../components/RiskBadge';
import { Search, Filter, PlusCircle, RefreshCw, Eye, CheckCircle, XCircle, CheckSquare, Square, Download } from 'lucide-react';
import { NewClaimModal } from '../components/NewClaimModal';

interface ClaimsPageProps {
  onSelectClaim: (claim: Claim) => void;
  searchTerm: string;
}

export const ClaimsPage: React.FC<ClaimsPageProps> = ({ onSelectClaim, searchTerm }) => {
  const [claims, setClaims] = useState<Claim[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [riskFilter, setRiskFilter] = useState<string>('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchClaims = async () => {
    setLoading(true);
    try {
      const res = await claimsApi.getClaims({
        limit: 50,
        status: statusFilter || undefined,
        risk_level: riskFilter || undefined,
        search: searchTerm || undefined,
      });
      setClaims(res.claims);
      setTotal(res.total);
      setSelectedIds([]);
    } catch (err) {
      console.error('Error fetching claims:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClaims();
  }, [statusFilter, riskFilter, searchTerm]);

  const handleSelectAll = () => {
    if (selectedIds.length === claims.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(claims.map((c) => c.claim_id));
    }
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleQuickStatusUpdate = async (claimId: string, status: string) => {
    setActionLoading(true);
    try {
      await claimsApi.updateClaimStatus(
        claimId,
        status,
        `Quick ${status} action by Admin in claims registry.`
      );
      fetchClaims();
    } catch (err) {
      alert(`Error setting status to ${status}: ${err}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleBatchAction = async (status: string) => {
    if (selectedIds.length === 0) return;
    if (!confirm(`Are you sure you want to set status '${status}' for ${selectedIds.length} claim(s)?`)) return;

    setActionLoading(true);
    try {
      await claimsApi.batchUpdateStatus(
        selectedIds,
        status,
        `Admin Batch ${status} operational review decision.`
      );
      fetchClaims();
    } catch (err) {
      alert(`Error in batch ${status}: ${err}`);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-slate-950 border border-slate-800 shadow-xl">
        <div>
          <h2 className="text-lg font-bold text-slate-100">Healthcare Claims Management & Approval Engine</h2>
          <p className="text-xs text-slate-400">Review, inspect, batch approve, or reject incoming insurance claims.</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => claimsApi.exportClaimsCSV({ status: statusFilter, risk_level: riskFilter, search: searchTerm })}
            className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-cyan-300 font-semibold text-xs flex items-center gap-1.5 transition-all"
            title="Download CSV export of claims"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <button
            onClick={() => setIsNewModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-semibold text-xs flex items-center gap-2 shadow-lg shadow-cyan-950 transition-all"
          >
            <PlusCircle className="w-4 h-4" /> Submit Claim
          </button>
          <button
            onClick={fetchClaims}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-cyan-400"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filter Toolbar & Batch Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-slate-400 font-semibold">
            <Filter className="w-4 h-4 text-cyan-400" /> Filters:
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-slate-200 focus:outline-none focus:border-cyan-500"
          >
            <option value="">All Operational Statuses</option>
            <option value="SUBMITTED">SUBMITTED</option>
            <option value="UNDER_REVIEW">UNDER_REVIEW</option>
            <option value="APPROVED">APPROVED</option>
            <option value="REJECTED">REJECTED</option>
            <option value="INVESTIGATION">INVESTIGATION</option>
          </select>

          <select
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value)}
            className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-slate-200 focus:outline-none focus:border-cyan-500"
          >
            <option value="">All Risk Levels</option>
            <option value="LOW">LOW RISK</option>
            <option value="MEDIUM">MEDIUM RISK</option>
            <option value="HIGH">HIGH RISK</option>
            <option value="CRITICAL">CRITICAL RISK</option>
          </select>
        </div>

        {/* Batch Decision Controls */}
        {selectedIds.length > 0 ? (
          <div className="flex items-center gap-2 bg-slate-900 px-3 py-1.5 rounded-lg border border-cyan-500/40">
            <span className="font-semibold text-cyan-400">{selectedIds.length} Selected</span>
            <button
              onClick={() => handleBatchAction('APPROVED')}
              disabled={actionLoading}
              className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center gap-1"
            >
              <CheckCircle className="w-3.5 h-3.5" /> Approve Selected
            </button>
            <button
              onClick={() => handleBatchAction('REJECTED')}
              disabled={actionLoading}
              className="px-2.5 py-1 rounded bg-red-600 hover:bg-red-500 text-white font-semibold text-xs flex items-center gap-1"
            >
              <XCircle className="w-3.5 h-3.5" /> Reject Selected
            </button>
          </div>
        ) : (
          <div className="text-slate-400">
            Showing <span className="font-bold text-cyan-400">{claims.length}</span> of {total} claims
          </div>
        )}
      </div>

      {/* Claims Data Table */}
      <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 shadow-xl overflow-x-auto">
        {loading ? (
          <div className="p-12 text-center text-slate-400">Loading claims...</div>
        ) : claims.length === 0 ? (
          <div className="p-12 text-center text-slate-500">No claims matching selected filters.</div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900 text-slate-400 uppercase font-semibold text-[10px] border-b border-slate-800">
              <tr>
                <th className="p-3 w-8">
                  <button onClick={handleSelectAll} className="text-slate-400 hover:text-cyan-400">
                    {selectedIds.length === claims.length && claims.length > 0 ? (
                      <CheckSquare className="w-4 h-4 text-cyan-400" />
                    ) : (
                      <Square className="w-4 h-4" />
                    )}
                  </button>
                </th>
                <th className="p-3">Claim ID</th>
                <th className="p-3">Patient / Policy</th>
                <th className="p-3">Procedure / Diagnosis</th>
                <th className="p-3">Amount (₹)</th>
                <th className="p-3">Risk Level</th>
                <th className="p-3">Status</th>
                <th className="p-3">Submission Date</th>
                <th className="p-3">Admin Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900">
              {claims.map((claim) => {
                const isSelected = selectedIds.includes(claim.claim_id);
                return (
                  <tr
                    key={claim.claim_id}
                    className={`hover:bg-slate-900/60 transition-colors ${
                      isSelected ? 'bg-cyan-950/20' : ''
                    }`}
                  >
                    <td className="p-3">
                      <button
                        onClick={() => handleToggleSelect(claim.claim_id)}
                        className="text-slate-400 hover:text-cyan-400"
                      >
                        {isSelected ? (
                          <CheckSquare className="w-4 h-4 text-cyan-400" />
                        ) : (
                          <Square className="w-4 h-4" />
                        )}
                      </button>
                    </td>
                    <td className="p-3 font-mono font-bold text-cyan-300">{claim.claim_id}</td>
                    <td className="p-3">
                      <div className="font-medium text-slate-200">{claim.patient_id}</div>
                      <div className="text-[11px] text-slate-400">{claim.policy_id}</div>
                    </td>
                    <td className="p-3">
                      <div className="font-medium text-slate-200">{claim.procedure}</div>
                      <div className="text-[11px] text-slate-400">{claim.diagnosis}</div>
                    </td>
                    <td className="p-3 font-mono text-slate-100 font-semibold">
                      ₹{claim.claim_amount.toLocaleString('en-IN')}
                    </td>
                    <td className="p-3">
                      <RiskBadge level={claim.risk_score?.risk_level} score={claim.risk_score?.overall_score} />
                    </td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                          claim.claim_status === 'APPROVED'
                            ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                            : claim.claim_status === 'REJECTED'
                            ? 'bg-red-950 text-red-400 border border-red-800'
                            : claim.claim_status === 'INVESTIGATION'
                            ? 'bg-amber-950 text-amber-400 border border-amber-800'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {claim.claim_status}
                      </span>
                    </td>
                    <td className="p-3 text-slate-400">{claim.submission_date}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-1.5">
                        {/* Quick Approve / Reject Icon Buttons */}
                        {claim.claim_status !== 'APPROVED' && (
                          <button
                            onClick={() => handleQuickStatusUpdate(claim.claim_id, 'APPROVED')}
                            disabled={actionLoading}
                            className="p-1.5 rounded-lg bg-emerald-950 border border-emerald-800 hover:bg-emerald-600 text-emerald-400 hover:text-white transition-colors"
                            title="Quick Approve Claim"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </button>
                        )}
                        {claim.claim_status !== 'REJECTED' && (
                          <button
                            onClick={() => handleQuickStatusUpdate(claim.claim_id, 'REJECTED')}
                            disabled={actionLoading}
                            className="p-1.5 rounded-lg bg-red-950 border border-red-800 hover:bg-red-600 text-red-400 hover:text-white transition-colors"
                            title="Quick Reject Claim"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => onSelectClaim(claim)}
                          className="px-2 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 font-medium transition-all flex items-center gap-1 text-[11px]"
                          title="Inspect full claim details & SHAP explanation"
                        >
                          <Eye className="w-3.5 h-3.5" /> Inspect
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* New Claim Modal */}
      <NewClaimModal isOpen={isNewModalOpen} onClose={() => setIsNewModalOpen(false)} onSuccess={fetchClaims} />
    </div>
  );
};

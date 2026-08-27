import React, { useState, useEffect } from 'react';
import { Claim } from '../types';
import { claimsApi } from '../services/api';
import { RiskBadge } from '../components/RiskBadge';
import { CheckCircle2, Eye, CheckCircle, XCircle } from 'lucide-react';

interface InvestigationQueuePageProps {
  onSelectClaim: (claim: Claim) => void;
}

export const InvestigationQueuePage: React.FC<InvestigationQueuePageProps> = ({ onSelectClaim }) => {
  const [claims, setClaims] = useState<Claim[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchInvestigationQueue = async () => {
    setLoading(true);
    try {
      const res = await claimsApi.getClaims({ status: 'INVESTIGATION', limit: 100 });
      setClaims(res.claims);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvestigationQueue();
  }, []);

  const handleQuickStatusUpdate = async (claimId: string, status: string) => {
    setActionLoading(true);
    try {
      await claimsApi.updateClaimStatus(
        claimId,
        status,
        `Operational ${status} decision from Investigation Queue.`
      );
      fetchInvestigationQueue();
    } catch (err) {
      alert(`Error updating claim status: ${err}`);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="p-5 rounded-2xl bg-amber-950/40 border border-amber-500/30 shadow-xl flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-amber-300 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-amber-400" /> Active Operational Investigation Queue
          </h2>
          <p className="text-xs text-amber-200/80">Claims requiring mandatory human reviewer verification and audit documentation.</p>
        </div>
        <div className="px-3 py-1 rounded-full bg-amber-900/60 border border-amber-700 text-amber-300 text-xs font-bold font-mono">
          {claims.length} Claims Flagged
        </div>
      </div>

      <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 shadow-xl overflow-x-auto">
        {loading ? (
          <div className="p-8 text-center text-slate-400">Loading Investigation Queue...</div>
        ) : claims.length === 0 ? (
          <div className="p-8 text-center text-slate-500">No claims currently pending investigation.</div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900 text-slate-400 uppercase font-semibold text-[10px] border-b border-slate-800">
              <tr>
                <th className="p-3">Claim ID</th>
                <th className="p-3">Patient / Provider</th>
                <th className="p-3">Procedure</th>
                <th className="p-3">Claim Amount</th>
                <th className="p-3">Risk Score</th>
                <th className="p-3">Admin Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900">
              {claims.map((claim) => (
                <tr key={claim.claim_id} className="hover:bg-slate-900/60">
                  <td className="p-3 font-mono font-bold text-amber-300">{claim.claim_id}</td>
                  <td className="p-3 text-slate-300">{claim.patient_id} / {claim.provider_id}</td>
                  <td className="p-3 text-slate-200 font-medium">{claim.procedure}</td>
                  <td className="p-3 font-mono text-cyan-300">₹{claim.claim_amount.toLocaleString('en-IN')}</td>
                  <td className="p-3">
                    <RiskBadge level={claim.risk_score?.risk_level} score={claim.risk_score?.overall_score} />
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleQuickStatusUpdate(claim.claim_id, 'APPROVED')}
                        disabled={actionLoading}
                        className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-[11px] flex items-center gap-1"
                        title="Approve Claim"
                      >
                        <CheckCircle className="w-3.5 h-3.5" /> Approve
                      </button>
                      <button
                        onClick={() => handleQuickStatusUpdate(claim.claim_id, 'REJECTED')}
                        disabled={actionLoading}
                        className="px-2.5 py-1 rounded bg-red-600 hover:bg-red-500 text-white font-semibold text-[11px] flex items-center gap-1"
                        title="Reject Claim"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Reject
                      </button>
                      <button
                        onClick={() => onSelectClaim(claim)}
                        className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-cyan-300 text-[11px] flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" /> Inspect
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { Policy } from '../types';
import { claimsApi } from '../services/api';
import { ShieldCheck } from 'lucide-react';

export const PoliciesPage: React.FC = () => {
  const [policies, setPolicies] = useState<Policy[]>([]);

  useEffect(() => {
    claimsApi.getPolicies().then((res) => setPolicies(res.policies)).catch(console.error);
  }, []);

  return (
    <div className="space-y-6">
      <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 shadow-xl">
        <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-cyan-400" /> Insurance Policy Registry & Coverage Limits
        </h2>
        <p className="text-xs text-slate-400">Policy types: Individual, Family, Senior, Corporate</p>
      </div>

      <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 shadow-xl overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-900 text-slate-400 uppercase font-semibold text-[10px] border-b border-slate-800">
            <tr>
              <th className="p-3">Policy ID</th>
              <th className="p-3">Type</th>
              <th className="p-3">Coverage (₹)</th>
              <th className="p-3">Premium (₹)</th>
              <th className="p-3">Room Rent Limit</th>
              <th className="p-3">Claim Limit</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-900">
            {policies.map((pol) => (
              <tr key={pol.policy_id} className="hover:bg-slate-900/60">
                <td className="p-3 font-mono font-bold text-cyan-300">{pol.policy_id}</td>
                <td className="p-3 font-semibold text-slate-200">{pol.policy_type}</td>
                <td className="p-3 font-mono text-emerald-400">₹{pol.coverage_amount.toLocaleString('en-IN')}</td>
                <td className="p-3 font-mono text-slate-300">₹{pol.premium.toLocaleString('en-IN')}</td>
                <td className="p-3 font-mono text-slate-400">₹{pol.room_rent_limit.toLocaleString('en-IN')}</td>
                <td className="p-3 font-mono text-slate-400">₹{pol.claim_limit.toLocaleString('en-IN')}</td>
                <td className="p-3">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950 text-emerald-400 border border-emerald-800">
                    {pol.coverage_status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

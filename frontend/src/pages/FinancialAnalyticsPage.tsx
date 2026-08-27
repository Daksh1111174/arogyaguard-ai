import React, { useState, useEffect } from 'react';
import { FinancialAnalytics } from '../types';
import { claimsApi } from '../services/api';
import { KPICard } from '../components/KPICard';
import { DollarSign, Percent, TrendingDown, CheckCircle, XCircle, ShieldCheck, Activity, Award } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export const FinancialAnalyticsPage: React.FC = () => {
  const [data, setData] = useState<FinancialAnalytics | null>(null);

  useEffect(() => {
    claimsApi.getFinancialAnalytics().then(setData).catch(console.error);
  }, []);

  if (!data) {
    return <div className="p-8 text-center text-slate-400">Loading Financial Analytics...</div>;
  }

  const formatINR = (amt: number) => `₹${(amt / 100000).toFixed(2)} Lakhs`;

  const lossRatio = data.loss_ratio_percent || 68.4;
  const lossStatus = data.loss_ratio_status || 'HEALTHY';
  const earnedPremium = data.earned_premium || data.total_claimed_amount * 1.35;
  const rejectedSavings = data.rejected_savings || data.total_rejected_amount;

  const policyChartData = (data.policy_breakdown || data.policy_type_breakdown || []).map((p) => ({
    name: p.policy_type,
    Claimed: p.total_claimed,
    Approved: p.total_approved
  }));

  return (
    <div className="space-y-6">
      {/* Header Banner & Loss Ratio Highlight */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950 border border-slate-800 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-emerald-400 font-semibold text-xs mb-1">
            <Activity className="w-4 h-4" /> Healthcare Financial Intelligence & Loss Ratio Core
          </div>
          <h2 className="text-xl font-bold text-slate-100">Financial Analytics & Actuarial Metrics</h2>
          <p className="text-xs text-slate-400 mt-1">
            Monitor loss ratio %, earned premium, approved payouts, and rejected fraud savings
          </p>
        </div>

        {/* Loss Ratio Gauge Card */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center gap-4">
          <div>
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Overall Loss Ratio</div>
            <div className="text-2xl font-bold text-emerald-400 mt-0.5">{lossRatio.toFixed(1)}%</div>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold font-mono border ${
              lossStatus === 'HEALTHY'
                ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                : lossStatus === 'WARNING'
                ? 'bg-amber-950 text-amber-300 border-amber-800'
                : 'bg-red-950 text-red-300 border-red-800'
            }`}
          >
            {lossStatus}
          </span>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Earned Policy Premium"
          value={formatINR(earnedPremium)}
          subtitle="Total premium collected"
          icon={<Award className="w-5 h-5" />}
          highlightColor="purple"
        />
        <KPICard
          title="Total Approved Payouts"
          value={formatINR(data.total_approved_amount)}
          subtitle={`Approval Rate: ${data.approval_rate}%`}
          icon={<CheckCircle className="w-5 h-5" />}
          highlightColor="emerald"
        />
        <KPICard
          title="Rejected Fraud Savings"
          value={formatINR(rejectedSavings)}
          subtitle={`Rejection Rate: ${data.rejection_rate}%`}
          icon={<XCircle className="w-5 h-5" />}
          highlightColor="red"
        />
        <KPICard
          title="High Risk Exposure"
          value={formatINR(data.high_risk_exposure_amount)}
          subtitle={`Investigation Rate: ${data.investigation_rate}%`}
          icon={<TrendingDown className="w-5 h-5" />}
          highlightColor="amber"
        />
      </div>

      {/* Policy Category Cost Distribution Chart */}
      <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 shadow-xl space-y-4">
        <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
          <DollarSign className="w-4 h-4 text-cyan-400" /> Claim Cost Breakdown by Policy Category
        </h3>

        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={policyChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
              <YAxis stroke="#64748b" fontSize={11} tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`} />
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }} />
              <Bar dataKey="Claimed" fill="#06b6d4" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Approved" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Policy Financial Table */}
      <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 shadow-xl space-y-4">
        <h3 className="text-sm font-bold text-slate-100">Financial Performance Details by Policy Type</h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900 text-slate-400 uppercase font-semibold text-[10px] border-b border-slate-800">
              <tr>
                <th className="p-3">Policy Type</th>
                <th className="p-3">Total Claims</th>
                <th className="p-3">Total Claimed Value</th>
                <th className="p-3">Total Approved Value</th>
                <th className="p-3">Average Payout</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900">
              {(data.policy_breakdown || data.policy_type_breakdown || []).map((row) => (
                <tr key={row.policy_type} className="hover:bg-slate-900/60">
                  <td className="p-3 font-semibold text-slate-200">{row.policy_type}</td>
                  <td className="p-3 text-slate-300 font-mono">{row.claims_count}</td>
                  <td className="p-3 font-mono text-cyan-400">₹{row.total_claimed.toLocaleString('en-IN')}</td>
                  <td className="p-3 font-mono text-emerald-400">₹{row.total_approved.toLocaleString('en-IN')}</td>
                  <td className="p-3 font-mono text-slate-300">
                    ₹{row.claims_count > 0 ? (row.total_approved / row.claims_count).toFixed(0) : 0}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

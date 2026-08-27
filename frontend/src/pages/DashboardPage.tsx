import React from 'react';
import { DashboardOverview, Claim } from '../types';
import { KPICard } from '../components/KPICard';
import { RiskBadge } from '../components/RiskBadge';
import { EthicalDisclaimer } from '../components/EthicalDisclaimer';
import { FileText, DollarSign, AlertTriangle, Clock, CheckCircle2, XCircle, ShieldAlert, ArrowRight } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar, Cell } from 'recharts';

interface DashboardPageProps {
  data: DashboardOverview | null;
  onSelectClaim: (claim: Claim) => void;
  onNavigate: (tab: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ data, onSelectClaim, onNavigate }) => {
  if (!data) {
    return (
      <div className="p-8 text-center text-slate-400">
        <div className="animate-spin w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full mx-auto mb-4" />
        Loading ArogyaGuard AI Operational Dashboard...
      </div>
    );
  }

  const formatINR = (amt: number) => {
    if (amt >= 10000000) return `₹${(amt / 10000000).toFixed(2)} Cr`;
    if (amt >= 100000) return `₹${(amt / 100000).toFixed(2)} L`;
    return `₹${amt.toLocaleString('en-IN')}`;
  };

  const riskBarData = [
    { name: 'LOW', count: data.risk_distribution.LOW || 0, color: '#10b981' },
    { name: 'MEDIUM', count: data.risk_distribution.MEDIUM || 0, color: '#f59e0b' },
    { name: 'HIGH', count: data.risk_distribution.HIGH || 0, color: '#f97316' },
    { name: 'CRITICAL', count: data.risk_distribution.CRITICAL || 0, color: '#ef4444' },
  ];

  return (
    <div className="space-y-6">
      <EthicalDisclaimer />

      {/* Primary Operational KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Total Claims Received"
          value={data.total_claims.toLocaleString('en-IN')}
          subtitle={`${data.pending_claims} Pending Operational Review`}
          icon={<FileText className="w-5 h-5" />}
          highlightColor="blue"
        />
        <KPICard
          title="Total Claimed Value"
          value={formatINR(data.total_claimed_amount)}
          subtitle={`Approved Value: ${formatINR(data.total_approved_amount)}`}
          icon={<DollarSign className="w-5 h-5" />}
          highlightColor="emerald"
        />
        <KPICard
          title="Potential Anomaly Amount"
          value={formatINR(data.potential_anomaly_amount)}
          subtitle={`${data.high_risk_claims_count} High-Risk Claims Identified`}
          icon={<AlertTriangle className="w-5 h-5" />}
          highlightColor="amber"
        />
        <KPICard
          title="Under Investigation"
          value={data.investigation_claims}
          subtitle={`Avg AI Analysis Time: ${data.average_processing_time_hours} hrs`}
          icon={<Clock className="w-5 h-5" />}
          highlightColor="purple"
        />
      </div>

      {/* Analytics Grid: Claims Trend & Risk Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Claims Monthly Value Trend */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-slate-950 border border-slate-800 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-100">Monthly Claim Volume & Approved Value Trend</h3>
              <p className="text-xs text-slate-400">Historical intake vs operational approval payouts</p>
            </div>
            <button onClick={() => onNavigate('financial-analytics')} className="text-xs text-cyan-400 hover:underline flex items-center gap-1 font-medium">
              Financial Breakdown <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.monthly_trends} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="month" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                  formatter={(value: any) => [`₹${Number(value).toLocaleString('en-IN')}`, 'Val']}
                />
                <Line type="monotone" dataKey="claimed_val" name="Claimed Value" stroke="#06b6d4" strokeWidth={2.5} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="approved_val" name="Approved Value" stroke="#10b981" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Risk Distribution Breakdown */}
        <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 shadow-xl space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-100">AI Risk Distribution</h3>
            <p className="text-xs text-slate-400">Categorization across operational risk bands</p>
          </div>

          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={riskBarData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }} />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {riskBarData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-900">
            <div className="flex items-center justify-between p-2 rounded bg-slate-900">
              <span className="text-slate-400">Low Risk:</span>
              <span className="font-bold text-emerald-400">{data.risk_distribution.LOW || 0}</span>
            </div>
            <div className="flex items-center justify-between p-2 rounded bg-slate-900">
              <span className="text-slate-400">Medium Risk:</span>
              <span className="font-bold text-amber-400">{data.risk_distribution.MEDIUM || 0}</span>
            </div>
            <div className="flex items-center justify-between p-2 rounded bg-slate-900">
              <span className="text-slate-400">High Risk:</span>
              <span className="font-bold text-orange-400">{data.risk_distribution.HIGH || 0}</span>
            </div>
            <div className="flex items-center justify-between p-2 rounded bg-slate-900">
              <span className="text-slate-400">Critical Risk:</span>
              <span className="font-bold text-red-400">{data.risk_distribution.CRITICAL || 0}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Top Anomalous Claims & Provider Risk Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top Anomalies Table */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-slate-950 border border-slate-800 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-amber-400" />
              <div>
                <h3 className="text-sm font-bold text-slate-100">Top Flagged Anomalies & High Risk Claims</h3>
                <p className="text-xs text-slate-400">Statistical anomalies requiring prioritized human review</p>
              </div>
            </div>
            <button onClick={() => onNavigate('claims')} className="text-xs text-cyan-400 hover:underline flex items-center gap-1 font-medium">
              View All Claims <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900 text-slate-400 uppercase font-semibold text-[10px] border-b border-slate-800">
                <tr>
                  <th className="p-3">Claim ID</th>
                  <th className="p-3">Procedure</th>
                  <th className="p-3">Claim Amount</th>
                  <th className="p-3">Risk Level</th>
                  <th className="p-3">Anomaly Status</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900">
                {data.top_anomalies.map((claim) => (
                  <tr key={claim.claim_id} className="hover:bg-slate-900/60 transition-colors">
                    <td className="p-3 font-mono font-bold text-cyan-300">{claim.claim_id}</td>
                    <td className="p-3 text-slate-300 font-medium">{claim.procedure}</td>
                    <td className="p-3 font-mono text-slate-200">₹{claim.claim_amount.toLocaleString('en-IN')}</td>
                    <td className="p-3">
                      <RiskBadge level={claim.risk_score?.risk_level} score={claim.risk_score?.overall_score} />
                    </td>
                    <td className="p-3 text-slate-400">
                      {claim.ml_prediction?.isolation_forest_status || 'SUSPICIOUS'}
                    </td>
                    <td className="p-3">
                      <button
                        onClick={() => onSelectClaim(claim)}
                        className="px-2.5 py-1 rounded bg-slate-800 hover:bg-cyan-600 hover:text-white text-cyan-300 font-medium transition-colors"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Provider Risk Ranking */}
        <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-100">Top Provider Risk Signals</h3>
            <button onClick={() => onNavigate('providers')} className="text-xs text-cyan-400 hover:underline">
              View Providers
            </button>
          </div>

          <div className="space-y-3">
            {data.top_risky_providers.map((prov) => (
              <div key={prov.provider_id} className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <div className="font-semibold text-slate-200">{prov.hospital_name}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {prov.city} • {prov.total_claims} claims ({prov.high_risk_claims} high risk)
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-amber-400">{prov.provider_risk_score}</div>
                  <div className="text-[10px] text-slate-500">Risk Index</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

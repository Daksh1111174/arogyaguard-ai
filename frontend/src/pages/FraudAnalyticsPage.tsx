import React, { useState, useEffect } from 'react';
import { DashboardOverview } from '../types';
import { claimsApi } from '../services/api';
import { EthicalDisclaimer } from '../components/EthicalDisclaimer';
import { BrainCircuit, AlertTriangle, ShieldCheck, Zap, Activity } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell, PieChart, Pie } from 'recharts';

export const FraudAnalyticsPage: React.FC = () => {
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [globalShap, setGlobalShap] = useState<Array<{ feature: string; mean_shap_value: number }>>([]);

  useEffect(() => {
    claimsApi.getOverview().then(setOverview).catch(console.error);
    claimsApi.getGlobalSHAPSummary().then(setGlobalShap).catch(console.error);
  }, []);

  if (!overview) {
    return <div className="p-8 text-center text-slate-400">Loading AI Fraud & Risk Analytics Center...</div>;
  }

  const formatINR = (amt: number) => `₹${(amt / 100000).toFixed(2)} Lakhs`;

  const pieData = [
    { name: 'Normal Claims', value: overview.total_claims - overview.high_risk_claims_count, color: '#10b981' },
    { name: 'Anomalous / High-Risk', value: overview.high_risk_claims_count, color: '#f97316' },
  ];

  return (
    <div className="space-y-6">
      <EthicalDisclaimer />

      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 border border-slate-800 shadow-2xl flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 font-semibold text-xs mb-1">
            <BrainCircuit className="w-4 h-4" /> AI Risk Intelligence & Anomaly Core
          </div>
          <h2 className="text-xl font-bold text-slate-100">Fraud & Anomaly Analytics Center</h2>
          <p className="text-xs text-slate-400 mt-1">
            Isolation Forest unsupervised scoring & Supervised Random Forest feature contributions
          </p>
        </div>

        <div className="p-3 rounded-xl bg-cyan-950/60 border border-cyan-800 text-right">
          <div className="text-xs text-cyan-300">Total Potential Exposure</div>
          <div className="text-xl font-bold text-cyan-400">{formatINR(overview.potential_anomaly_amount)}</div>
        </div>
      </div>

      {/* Analytics Visuals Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Anomaly Ratio Pie Chart */}
        <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-400" /> Operational Anomaly Ratio
          </h3>

          <div className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="flex justify-around text-xs pt-2 border-t border-slate-900">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-emerald-500" />
              <span className="text-slate-300">Normal Claims ({overview.total_claims - overview.high_risk_claims_count})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-orange-500" />
              <span className="text-slate-300">Anomalous / High Risk ({overview.high_risk_claims_count})</span>
            </div>
          </div>
        </div>

        {/* Global SHAP Feature Impact Distribution */}
        <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <Activity className="w-4 h-4 text-cyan-400" /> Global SHAP Feature Importance Distribution
          </h3>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={globalShap} layout="vertical" margin={{ top: 5, right: 20, left: 60, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis type="number" stroke="#64748b" fontSize={11} />
                <YAxis dataKey="feature" type="category" stroke="#64748b" fontSize={10} width={120} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }} />
                <Bar dataKey="mean_shap_value" fill="#06b6d4" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

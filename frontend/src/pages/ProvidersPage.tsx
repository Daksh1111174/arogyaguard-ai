import React, { useState, useEffect } from 'react';
import { Provider } from '../types';
import { claimsApi } from '../services/api';
import { Building2 } from 'lucide-react';

export const ProvidersPage: React.FC = () => {
  const [providers, setProviders] = useState<Provider[]>([]);

  useEffect(() => {
    claimsApi.getProviders().then((res) => setProviders(res.providers)).catch(console.error);
  }, []);

  return (
    <div className="space-y-6">
      <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 shadow-xl">
        <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
          <Building2 className="w-5 h-5 text-cyan-400" /> Hospital Provider Network Risk Analytics
        </h2>
        <p className="text-xs text-slate-400">
          Provider risk scores indicate statistical pattern unusualness requiring routine operational review.
        </p>
      </div>

      <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 shadow-xl overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-900 text-slate-400 uppercase font-semibold text-[10px] border-b border-slate-800">
            <tr>
              <th className="p-3">Provider ID</th>
              <th className="p-3">Hospital Name</th>
              <th className="p-3">City</th>
              <th className="p-3">Type</th>
              <th className="p-3">Specialization</th>
              <th className="p-3">Network Status</th>
              <th className="p-3">Risk Index</th>
              <th className="p-3">Total Claims</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-900">
            {providers.map((prov) => (
              <tr key={prov.provider_id} className="hover:bg-slate-900/60">
                <td className="p-3 font-mono font-bold text-cyan-300">{prov.provider_id}</td>
                <td className="p-3 font-semibold text-slate-200">{prov.hospital_name}</td>
                <td className="p-3 text-slate-300">{prov.city}</td>
                <td className="p-3 text-slate-400">{prov.hospital_type}</td>
                <td className="p-3 text-slate-400">{prov.specialization}</td>
                <td className="p-3">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    prov.network_status === 'IN_NETWORK' ? 'bg-cyan-950 text-cyan-400 border border-cyan-800' : 'bg-slate-800 text-slate-400'
                  }`}>
                    {prov.network_status}
                  </span>
                </td>
                <td className="p-3 font-mono font-bold text-amber-400">{prov.provider_risk_score}</td>
                <td className="p-3 font-mono text-slate-300">{prov.total_claims || 0}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

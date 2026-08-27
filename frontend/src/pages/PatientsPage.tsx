import React, { useState, useEffect } from 'react';
import { Patient } from '../types';
import { claimsApi } from '../services/api';
import { Users, Search } from 'lucide-react';

export const PatientsPage: React.FC = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    claimsApi.getPatients({ search }).then((res) => {
      setPatients(res.patients);
      setLoading(false);
    }).catch(console.error);
  }, [search]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between p-5 rounded-2xl bg-slate-950 border border-slate-800 shadow-xl">
        <div>
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <Users className="w-5 h-5 text-cyan-400" /> Patient Demographics & Claim History
          </h2>
          <p className="text-xs text-slate-400">Synthetic patient profiles without real personal information.</p>
        </div>

        <div className="relative w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search patient ID or city..."
            className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200"
          />
        </div>
      </div>

      <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 shadow-xl overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-900 text-slate-400 uppercase font-semibold text-[10px] border-b border-slate-800">
            <tr>
              <th className="p-3">Patient ID</th>
              <th className="p-3">Age / Gender</th>
              <th className="p-3">City</th>
              <th className="p-3">Occupation</th>
              <th className="p-3">Policy ID</th>
              <th className="p-3">Policy Window</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-900">
            {patients.map((pat) => (
              <tr key={pat.patient_id} className="hover:bg-slate-900/60">
                <td className="p-3 font-mono font-bold text-cyan-300">{pat.patient_id}</td>
                <td className="p-3 text-slate-200">{pat.age} / {pat.gender}</td>
                <td className="p-3 text-slate-300">{pat.city}</td>
                <td className="p-3 text-slate-400">{pat.occupation_category}</td>
                <td className="p-3 font-mono text-slate-300">{pat.policy_id}</td>
                <td className="p-3 text-slate-400">{pat.policy_start_date} to {pat.policy_end_date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { AuditLog } from '../types';
import { claimsApi } from '../services/api';
import { History } from 'lucide-react';

export const AuditLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);

  useEffect(() => {
    claimsApi.getAuditLogs({ limit: 100 }).then((res) => setLogs(res.logs)).catch(console.error);
  }, []);

  return (
    <div className="space-y-6">
      <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 shadow-xl">
        <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
          <History className="w-5 h-5 text-cyan-400" /> Complete Operational Audit Log
        </h2>
        <p className="text-xs text-slate-400">Immutable trail of claim review actions, status changes, and reason descriptions.</p>
      </div>

      <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 shadow-xl overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-900 text-slate-400 uppercase font-semibold text-[10px] border-b border-slate-800">
            <tr>
              <th className="p-3">Log ID</th>
              <th className="p-3">Claim ID</th>
              <th className="p-3">Reviewer ID</th>
              <th className="p-3">Action</th>
              <th className="p-3">Status Change</th>
              <th className="p-3">Officer Rationale / Reason</th>
              <th className="p-3">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-900">
            {logs.map((log) => (
              <tr key={log.id} className="hover:bg-slate-900/60">
                <td className="p-3 font-mono text-slate-500">#{log.id}</td>
                <td className="p-3 font-mono font-bold text-cyan-300">{log.claim_id}</td>
                <td className="p-3 text-slate-300 font-medium">{log.user_id}</td>
                <td className="p-3">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-slate-900 border border-slate-800 text-slate-200">
                    {log.action}
                  </span>
                </td>
                <td className="p-3 text-slate-400">
                  {log.previous_status ? `${log.previous_status} → ` : ''}
                  <strong className="text-slate-200">{log.new_status}</strong>
                </td>
                <td className="p-3 text-slate-300 max-w-xs truncate">{log.reason || 'N/A'}</td>
                <td className="p-3 text-slate-500 font-mono text-[10px]">{log.timestamp}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { Alert } from '../types';
import { claimsApi } from '../services/api';
import { AlertTriangle, CheckCircle } from 'lucide-react';

export const AlertsPage: React.FC = () => {
  const [alerts, setAlerts] = useState<Alert[]>([]);

  useEffect(() => {
    claimsApi.getAlerts(false).then(setAlerts).catch(console.error);
  }, []);

  const handleResolve = async (id: number) => {
    await claimsApi.resolveAlert(id);
    setAlerts(alerts.filter(a => a.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 shadow-xl">
        <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-red-400" /> Operational System Alerts & Spike Detection
        </h2>
        <p className="text-xs text-slate-400">Automated triggers for high-risk claims, policy inconsistencies, and duplicate signals.</p>
      </div>

      <div className="space-y-3">
        {alerts.length === 0 ? (
          <div className="p-8 text-center text-slate-500 bg-slate-950 rounded-2xl border border-slate-800">
            No active unresolved system alerts.
          </div>
        ) : (
          alerts.map((alert) => (
            <div key={alert.id} className="p-4 rounded-xl bg-slate-950 border border-red-500/30 flex items-center justify-between text-xs">
              <div className="space-y-1">
                <div className="font-bold text-red-400 flex items-center gap-2">
                  <span>[{alert.alert_type}]</span>
                  <span>{alert.title}</span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] bg-red-950 text-red-300 border border-red-800 font-mono">
                    {alert.severity}
                  </span>
                </div>
                <p className="text-slate-300">{alert.message}</p>
                <div className="text-[10px] text-slate-500">{alert.created_at}</div>
              </div>

              <button
                onClick={() => handleResolve(alert.id)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-emerald-600 hover:text-white text-slate-300 font-medium transition-colors flex items-center gap-1"
              >
                <CheckCircle className="w-3.5 h-3.5" /> Resolve
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { FraudRule } from '../types';
import { claimsApi } from '../services/api';
import { ShieldCheck, ToggleLeft, ToggleRight, Sliders, AlertTriangle, CheckCircle, RefreshCw } from 'lucide-react';

export const RulesControlPage: React.FC = () => {
  const [rules, setRules] = useState<FraudRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchRules = async () => {
    setLoading(true);
    try {
      const data = await claimsApi.getRules();
      setRules(data);
    } catch (e) {
      console.error('Error fetching rules:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRules();
  }, []);

  const handleToggleActive = async (ruleId: string, currentActive: boolean) => {
    setUpdatingId(ruleId);
    try {
      await claimsApi.updateRule(ruleId, !currentActive, undefined);
      setRules((prev) =>
        prev.map((r) => (r.rule_id === ruleId ? { ...r, is_active: !currentActive } : r))
      );
    } catch (err) {
      alert(`Failed to update rule ${ruleId}: ${err}`);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleSeverityChange = async (ruleId: string, newSeverity: string) => {
    setUpdatingId(ruleId);
    try {
      await claimsApi.updateRule(ruleId, undefined, newSeverity);
      setRules((prev) =>
        prev.map((r) => (r.rule_id === ruleId ? { ...r, severity: newSeverity as any } : r))
      );
    } catch (err) {
      alert(`Failed to update severity for ${ruleId}: ${err}`);
    } finally {
      setUpdatingId(null);
    }
  };

  const activeCount = rules.filter((r) => r.is_active).length;
  const totalTriggers = rules.reduce((acc, r) => acc + (r.trigger_count || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-950 via-slate-900 to-cyan-950 border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-cyan-400" /> Deterministic Business Rules Engine Control Center
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Configure, activate, or adjust severity levels for deterministic claim fraud rules (R001 - R008).
          </p>
        </div>

        <button
          onClick={fetchRules}
          className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-cyan-400 transition-colors flex items-center gap-2 text-xs font-semibold self-start md:self-auto"
        >
          <RefreshCw className="w-4 h-4" /> Refresh Rules
        </button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Rules Defined</div>
          <div className="text-2xl font-bold text-slate-100">{rules.length}</div>
          <div className="text-[11px] text-slate-500">Rules R001 to R008</div>
        </div>

        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Active Rules</div>
          <div className="text-2xl font-bold text-emerald-400">{activeCount}</div>
          <div className="text-[11px] text-emerald-500/80">Evaluating incoming claims</div>
        </div>

        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Inactive / Bypassed</div>
          <div className="text-2xl font-bold text-amber-400">{rules.length - activeCount}</div>
          <div className="text-[11px] text-amber-500/80">Disabled rules</div>
        </div>

        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Claims Flagged</div>
          <div className="text-2xl font-bold text-cyan-400">{totalTriggers.toLocaleString('en-IN')}</div>
          <div className="text-[11px] text-slate-400">Rule triggers in database</div>
        </div>
      </div>

      {/* Rules Registry Cards Grid */}
      {loading ? (
        <div className="p-12 text-center text-slate-400">Loading Rules Engine Registry...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rules.map((rule) => {
            const isUpdating = updatingId === rule.rule_id;
            return (
              <div
                key={rule.rule_id}
                className={`p-5 rounded-2xl border transition-all ${
                  rule.is_active
                    ? 'bg-slate-950 border-slate-800 shadow-lg'
                    : 'bg-slate-950/40 border-slate-900 opacity-60'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-cyan-950 border border-cyan-800 font-mono font-bold text-xs text-cyan-300">
                      {rule.rule_id}
                    </span>
                    <h3 className="font-bold text-slate-200 text-sm">{rule.rule_name}</h3>
                  </div>

                  {/* Active Toggle Switch */}
                  <button
                    onClick={() => handleToggleActive(rule.rule_id, rule.is_active)}
                    disabled={isUpdating}
                    className="flex items-center gap-1 text-xs font-semibold transition-colors"
                  >
                    {rule.is_active ? (
                      <span className="flex items-center gap-1 text-emerald-400 hover:text-emerald-300">
                        <ToggleRight className="w-6 h-6" /> ACTIVE
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-slate-500 hover:text-slate-400">
                        <ToggleLeft className="w-6 h-6" /> INACTIVE
                      </span>
                    )}
                  </button>
                </div>

                <p className="text-xs text-slate-400 mt-3">{rule.description}</p>

                <div className="flex items-center justify-between mt-5 pt-3 border-t border-slate-900 text-xs">
                  {/* Category Badge */}
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-slate-900 text-slate-400 border border-slate-800">
                    {rule.category}
                  </span>

                  {/* Severity Level Selector */}
                  <div className="flex items-center gap-2">
                    <span className="text-slate-500 text-[11px]">Severity:</span>
                    <select
                      value={rule.severity}
                      onChange={(e) => handleSeverityChange(rule.rule_id, e.target.value)}
                      disabled={isUpdating}
                      className={`bg-slate-900 border rounded px-2 py-1 text-xs font-semibold focus:outline-none ${
                        rule.severity === 'CRITICAL'
                          ? 'border-red-800 text-red-400'
                          : rule.severity === 'HIGH'
                          ? 'border-amber-800 text-amber-400'
                          : rule.severity === 'MEDIUM'
                          ? 'border-cyan-800 text-cyan-400'
                          : 'border-slate-800 text-slate-400'
                      }`}
                    >
                      <option value="LOW">LOW</option>
                      <option value="MEDIUM">MEDIUM</option>
                      <option value="HIGH">HIGH</option>
                      <option value="CRITICAL">CRITICAL</option>
                    </select>
                  </div>

                  {/* Trigger Count */}
                  <div className="flex items-center gap-1 font-mono text-cyan-400 font-semibold">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                    <span>{rule.trigger_count || 0} Triggers</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

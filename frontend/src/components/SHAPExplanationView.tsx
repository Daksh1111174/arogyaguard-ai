import React from 'react';
import { ArrowUpRight, ArrowDownRight, Info } from 'lucide-react';

interface SHAPExplanationViewProps {
  shapFeatures?: Record<string, number>;
  claimAmount?: number;
}

export const SHAPExplanationView: React.FC<SHAPExplanationViewProps> = ({ shapFeatures, claimAmount }) => {
  if (!shapFeatures || Object.keys(shapFeatures).length === 0) {
    return (
      <div className="p-4 text-xs text-slate-400 bg-slate-950 rounded-xl border border-slate-800">
        No feature impact data available for this claim.
      </div>
    );
  }

  // Separate risk increasing (+ > 0.05) vs risk decreasing factors
  const entries = Object.entries(shapFeatures);
  const increasing = entries.filter(([_, val]) => val > 0.03).sort((a, b) => b[1] - a[1]);
  const decreasing = entries.filter(([_, val]) => val <= 0.03).sort((a, b) => a[1] - b[1]);

  const formatFeatureName = (name: string) => {
    return name
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
        <span className="flex items-center gap-1.5">
          <Info className="w-4 h-4 text-cyan-400" />
          Explainable AI Feature Contributions (SHAP Values)
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        {/* Risk Increasing Factors */}
        <div className="p-4 rounded-xl bg-red-950/30 border border-red-500/20 space-y-3">
          <div className="font-semibold text-red-400 flex items-center justify-between">
            <span className="flex items-center gap-1">
              <ArrowUpRight className="w-4 h-4" />
              Risk-Increasing Factors
            </span>
            <span className="text-[10px] text-red-400/70">SHAP + Impact</span>
          </div>

          {increasing.length === 0 ? (
            <div className="text-slate-500 italic">No significant risk-increasing factors.</div>
          ) : (
            <div className="space-y-2">
              {increasing.map(([feat, val]) => (
                <div key={feat} className="flex items-center justify-between p-2 rounded bg-slate-900/60 border border-red-500/10">
                  <span className="text-slate-300 font-medium">{formatFeatureName(feat)}</span>
                  <span className="font-mono text-red-400 font-bold">+{val.toFixed(2)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Risk Reducing Factors */}
        <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/20 space-y-3">
          <div className="font-semibold text-emerald-400 flex items-center justify-between">
            <span className="flex items-center gap-1">
              <ArrowDownRight className="w-4 h-4" />
              Risk-Reducing / Baseline Factors
            </span>
            <span className="text-[10px] text-emerald-400/70">SHAP Neutral/Low</span>
          </div>

          {decreasing.length === 0 ? (
            <div className="text-slate-500 italic">No baseline factors recorded.</div>
          ) : (
            <div className="space-y-2">
              {decreasing.slice(0, 4).map(([feat, val]) => (
                <div key={feat} className="flex items-center justify-between p-2 rounded bg-slate-900/60 border border-emerald-500/10">
                  <span className="text-slate-300 font-medium">{formatFeatureName(feat)}</span>
                  <span className="font-mono text-emerald-400 font-bold">+{val.toFixed(2)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

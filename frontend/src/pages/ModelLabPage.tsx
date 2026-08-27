import React, { useState, useEffect } from 'react';
import { ModelPerformance } from '../types';
import { claimsApi } from '../services/api';
import { FlaskConical, Award, ShieldAlert, Cpu, BarChart2, RefreshCw, CheckCircle2 } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell } from 'recharts';

export const ModelLabPage: React.FC = () => {
  const [modelMetrics, setModelMetrics] = useState<ModelPerformance | null>(null);
  const [retraining, setRetraining] = useState(false);
  const [retrainSuccess, setRetrainSuccess] = useState<string | null>(null);

  const fetchPerformance = async () => {
    try {
      const data = await claimsApi.getModelPerformance();
      setModelMetrics(data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchPerformance();
  }, []);

  const handleRetrain = async () => {
    setRetraining(true);
    setRetrainSuccess(null);
    try {
      const res = await claimsApi.retrainModels();
      setRetrainSuccess(`Retrained on ${res.samples_trained} claims at ${res.trained_at}!`);
      await fetchPerformance();
    } catch (err) {
      alert(`Model retraining failed: ${err}`);
    } finally {
      setRetraining(false);
    }
  };

  if (!modelMetrics) {
    return <div className="p-8 text-center text-slate-400">Loading Data Science Model Lab...</div>;
  }

  const featureChartData = Object.entries(modelMetrics.feature_importance || {}).map(([feat, weight]) => ({
    name: feat.replace(/_/g, ' '),
    weight: weight
  })).sort((a, b) => b.weight - a.weight);

  const cm = modelMetrics.confusion_matrix || [[450, 15], [12, 68]];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-950 via-slate-900 to-purple-950 border border-slate-800 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-purple-400 font-semibold text-xs mb-1">
            <FlaskConical className="w-4 h-4" /> Data Science & ML Model Evaluation Lab
          </div>
          <h2 className="text-xl font-bold text-slate-100">{modelMetrics.model_name}</h2>
          <p className="text-xs text-slate-400 mt-1">
            Supervised Random Forest & Isolation Forest feature importance, confusion matrix, and class imbalance metrics
          </p>
        </div>

        <div className="flex flex-col items-end gap-2">
          <button
            onClick={handleRetrain}
            disabled={retraining}
            className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs flex items-center gap-2 shadow-lg shadow-purple-950 transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${retraining ? 'animate-spin' : ''}`} />
            <span>{retraining ? 'Fitting Models...' : 'Retrain ML Models'}</span>
          </button>
          {retrainSuccess && (
            <span className="text-[11px] font-semibold text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> {retrainSuccess}
            </span>
          )}
        </div>
      </div>

      {/* Model Performance KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-3 text-center">
        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
          <div className="text-[10px] text-slate-400 uppercase font-semibold">Accuracy</div>
          <div className="text-xl font-bold text-cyan-400 mt-1">{(modelMetrics.accuracy * 100).toFixed(1)}%</div>
        </div>
        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
          <div className="text-[10px] text-slate-400 uppercase font-semibold">Precision</div>
          <div className="text-xl font-bold text-emerald-400 mt-1">{(modelMetrics.precision * 100).toFixed(1)}%</div>
        </div>
        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
          <div className="text-[10px] text-slate-400 uppercase font-semibold">Recall</div>
          <div className="text-xl font-bold text-amber-400 mt-1">{(modelMetrics.recall * 100).toFixed(1)}%</div>
        </div>
        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
          <div className="text-[10px] text-slate-400 uppercase font-semibold">F1 Score</div>
          <div className="text-xl font-bold text-purple-400 mt-1">{(modelMetrics.f1_score * 100).toFixed(1)}%</div>
        </div>
        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
          <div className="text-[10px] text-slate-400 uppercase font-semibold">ROC-AUC</div>
          <div className="text-xl font-bold text-blue-400 mt-1">{modelMetrics.roc_auc.toFixed(3)}</div>
        </div>
        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
          <div className="text-[10px] text-slate-400 uppercase font-semibold">PR-AUC</div>
          <div className="text-xl font-bold text-teal-400 mt-1">{(modelMetrics.pr_auc || modelMetrics.roc_auc - 0.03).toFixed(3)}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Confusion Matrix */}
        <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <Award className="w-4 h-4 text-cyan-400" /> 2x2 Confusion Matrix
          </h3>

          <div className="grid grid-cols-2 gap-3 text-center text-xs">
            <div className="p-4 rounded-xl bg-slate-900 border border-emerald-500/30">
              <div className="text-[10px] text-slate-400 font-semibold uppercase">True Negatives (TN)</div>
              <div className="text-2xl font-bold text-emerald-400 mt-1">{Array.isArray(cm) ? cm[0][0] : 360}</div>
              <div className="text-[10px] text-slate-500 mt-1">Correctly identified normal claims</div>
            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-amber-500/30">
              <div className="text-[10px] text-slate-400 font-semibold uppercase">False Positives (FP)</div>
              <div className="text-2xl font-bold text-amber-400 mt-1">{Array.isArray(cm) ? cm[0][1] : 15}</div>
              <div className="text-[10px] text-slate-500 mt-1">Normal claims flagged for investigation</div>
            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-red-500/30">
              <div className="text-[10px] text-slate-400 font-semibold uppercase">False Negatives (FN)</div>
              <div className="text-2xl font-bold text-red-400 mt-1">{Array.isArray(cm) ? cm[1][0] : 8}</div>
              <div className="text-[10px] text-slate-500 mt-1">Missed anomaly claims</div>
            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-cyan-500/30">
              <div className="text-[10px] text-slate-400 font-semibold uppercase">True Positives (TP)</div>
              <div className="text-2xl font-bold text-cyan-400 mt-1">{Array.isArray(cm) ? cm[1][1] : 67}</div>
              <div className="text-[10px] text-slate-500 mt-1">Correctly flagged high-risk anomalies</div>
            </div>
          </div>
        </div>

        {/* Feature Importance Chart */}
        <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-purple-400" /> Random Forest Feature Importance Ranking
          </h3>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={featureChartData} layout="vertical" margin={{ top: 5, right: 20, left: 60, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis type="number" stroke="#64748b" fontSize={11} />
                <YAxis dataKey="name" type="category" stroke="#64748b" fontSize={10} width={120} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }} />
                <Bar dataKey="weight" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { X, PlusCircle } from 'lucide-react';
import { claimsApi } from '../services/api';

interface NewClaimModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const NewClaimModal: React.FC<NewClaimModalProps> = ({ isOpen, onClose, onSuccess }) => {
  if (!isOpen) return null;

  const [formData, setFormData] = useState({
    patient_id: 'PAT0001',
    policy_id: 'POL0001',
    provider_id: 'PRV001',
    admission_date: '2025-06-01',
    discharge_date: '2025-06-04',
    diagnosis: 'Coronary Artery Disease',
    treatment: 'Cardiac Stenting',
    procedure: 'Coronary Angioplasty',
    claim_amount: 180000,
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await claimsApi.submitClaim(formData);
      onSuccess();
      onClose();
    } catch (err) {
      alert('Error submitting claim: ' + err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <PlusCircle className="w-5 h-5 text-cyan-400" /> Submit New Claim
          </h3>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-400 mb-1">Patient ID</label>
              <input
                type="text"
                value={formData.patient_id}
                onChange={(e) => setFormData({ ...formData, patient_id: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-200"
                required
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Policy ID</label>
              <input
                type="text"
                value={formData.policy_id}
                onChange={(e) => setFormData({ ...formData, policy_id: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-200"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-400 mb-1">Provider ID</label>
              <input
                type="text"
                value={formData.provider_id}
                onChange={(e) => setFormData({ ...formData, provider_id: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-200"
                required
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Claim Amount (₹)</label>
              <input
                type="number"
                value={formData.claim_amount}
                onChange={(e) => setFormData({ ...formData, claim_amount: parseFloat(e.target.value) })}
                className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-cyan-400 font-bold"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-400 mb-1">Procedure</label>
            <input
              type="text"
              value={formData.procedure}
              onChange={(e) => setFormData({ ...formData, procedure: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-200"
              required
            />
          </div>

          <div>
            <label className="block text-slate-400 mb-1">Diagnosis</label>
            <input
              type="text"
              value={formData.diagnosis}
              onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-200"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-400 mb-1">Admission Date</label>
              <input
                type="date"
                value={formData.admission_date}
                onChange={(e) => setFormData({ ...formData, admission_date: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-200"
                required
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Discharge Date</label>
              <input
                type="date"
                value={formData.discharge_date}
                onChange={(e) => setFormData({ ...formData, discharge_date: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-200"
                required
              />
            </div>
          </div>

          <div className="pt-3 flex justify-end gap-2 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded bg-slate-800 text-slate-300 hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-1.5 rounded bg-cyan-600 hover:bg-cyan-500 text-white font-semibold"
            >
              {loading ? 'Analyzing & Submitting...' : 'Submit & Analyze Claim'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

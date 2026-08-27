import React from 'react';
import { ShieldAlert, Info } from 'lucide-react';

export const EthicalDisclaimer: React.FC = () => {
  return (
    <div className="bg-amber-950/40 border border-amber-500/30 rounded-xl p-4 mb-6 backdrop-blur-sm shadow-lg flex items-start gap-3">
      <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
      <div className="text-xs text-amber-200/90 leading-relaxed">
        <span className="font-semibold text-amber-300 mr-1">Mandatory Ethical & Compliance Disclaimer:</span>
        ArogyaGuard AI is an educational and analytical demonstration platform using synthetic data. AI-generated risk scores identify statistical anomalies and potential claim-review signals; they do not establish fraud or determine medical eligibility. Final claim decisions require authorized human review and applicable policy/legal procedures.
      </div>
    </div>
  );
};

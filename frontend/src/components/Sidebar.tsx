import React from 'react';
import {
  LayoutDashboard,
  FileText,
  Users,
  ShieldCheck,
  Building2,
  BrainCircuit,
  TrendingUp,
  FlaskConical,
  AlertTriangle,
  History,
  CheckCircle2,
  DollarSign,
  Sliders
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'claims', label: 'Claims Engine', icon: FileText },
    { id: 'investigation', label: 'Investigation Queue', icon: CheckCircle2 },
    { id: 'rules', label: 'Rules Engine Control', icon: Sliders },
    { id: 'patients', label: 'Patient Analytics', icon: Users },
    { id: 'policies', label: 'Policies', icon: ShieldCheck },
    { id: 'providers', label: 'Provider Risk', icon: Building2 },
    { id: 'fraud-analytics', label: 'Fraud & AI Center', icon: BrainCircuit },
    { id: 'financial-analytics', label: 'Financial Analytics', icon: DollarSign },
    { id: 'model-lab', label: 'Data Science Lab', icon: FlaskConical },
    { id: 'alerts', label: 'System Alerts', icon: AlertTriangle },
    { id: 'audit-logs', label: 'Audit Log', icon: History },
  ];

  return (
    <aside className="w-64 border-r border-slate-800 bg-slate-900/60 backdrop-blur-sm min-h-[calc(100vh-4rem)] p-4 flex flex-col justify-between shrink-0">
      <div className="space-y-1">
        <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
          Core Operations
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-gradient-to-r from-cyan-600/30 to-blue-600/30 text-cyan-300 border border-cyan-500/40 shadow-sm shadow-cyan-950'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-500'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-400 space-y-1">
        <div className="font-semibold text-slate-300 flex items-center justify-between">
          <span>Engine Status</span>
          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
        </div>
        <div>Isolation Forest: Active</div>
        <div>RF Classifier: Trained</div>
        <div className="text-[10px] text-slate-500 pt-1 border-t border-slate-800">
          SQLite Local Fallback Active
        </div>
      </div>
    </aside>
  );
};

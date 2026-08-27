import React from 'react';
import { ShieldCheck, Search, Bell, Activity, User } from 'lucide-react';

interface NavbarProps {
  searchTerm: string;
  onSearchChange: (val: string) => void;
  activeAlertsCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({ searchTerm, onSearchChange, activeAlertsCount = 0 }) => {
  return (
    <header className="h-16 border-b border-slate-800 bg-slate-900/90 backdrop-blur-md sticky top-0 z-40 px-6 flex items-center justify-between">
      {/* Brand Title */}
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-xl bg-gradient-to-tr from-cyan-600 to-blue-600 shadow-md shadow-cyan-500/20 text-white">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-400 bg-clip-text text-transparent tracking-tight">
              ArogyaGuard AI
            </h1>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-cyan-950 text-cyan-400 border border-cyan-800">
              v1.0 Demo
            </span>
          </div>
          <p className="text-[11px] text-slate-400 hidden sm:block">
            Healthcare Insurance Claims, Risk & Fraud Intelligence Platform
          </p>
        </div>
      </div>

      {/* Global Search Bar */}
      <div className="relative max-w-md w-full hidden md:block mx-4">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by Claim ID, Patient ID, Policy ID, Provider, or Diagnosis..."
          className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-4 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
        />
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-4">
        <div className="hidden lg:flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/30 text-emerald-400 text-xs">
          <Activity className="w-3.5 h-3.5 animate-pulse" />
          <span>ML Engine Active</span>
        </div>

        <button className="relative p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors">
          <Bell className="w-5 h-5" />
          {activeAlertsCount > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
              {activeAlertsCount}
            </span>
          )}
        </button>

        <div className="h-6 w-px bg-slate-800" />

        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white font-semibold text-xs border border-indigo-400/30 shadow-md">
            <User className="w-4 h-4" />
          </div>
          <div className="hidden xl:block text-left text-xs">
            <div className="font-semibold text-slate-200">Claims Officer</div>
            <div className="text-[10px] text-slate-400">Admin Clearance</div>
          </div>
        </div>
      </div>
    </header>
  );
};

import React from 'react';

interface KPICardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  trend?: string;
  trendPositive?: boolean;
  highlightColor?: 'blue' | 'emerald' | 'amber' | 'purple' | 'red';
}

export const KPICard: React.FC<KPICardProps> = ({
  title,
  value,
  subtitle,
  icon,
  trend,
  trendPositive = true,
  highlightColor = 'blue'
}) => {
  const borderGlow = {
    blue: 'border-cyan-500/30 hover:border-cyan-500/60 bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-950/20',
    emerald: 'border-emerald-500/30 hover:border-emerald-500/60 bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/20',
    amber: 'border-amber-500/30 hover:border-amber-500/60 bg-gradient-to-br from-slate-900 via-slate-900 to-amber-950/20',
    purple: 'border-purple-500/30 hover:border-purple-500/60 bg-gradient-to-br from-slate-900 via-slate-900 to-purple-950/20',
    red: 'border-red-500/30 hover:border-red-500/60 bg-gradient-to-br from-slate-900 via-slate-900 to-red-950/20',
  }[highlightColor];

  const iconBg = {
    blue: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
    emerald: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    amber: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    purple: 'bg-purple-500/10 text-purple-400 border-purple-400/20',
    red: 'bg-red-500/10 text-red-400 border-red-500/20',
  }[highlightColor];

  return (
    <div className={`p-5 rounded-xl border transition-all duration-200 shadow-lg relative overflow-hidden group ${borderGlow}`}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">{title}</span>
        <div className={`p-2.5 rounded-lg border ${iconBg}`}>
          {icon}
        </div>
      </div>
      <div className="mt-3">
        <div className="text-2xl font-bold text-slate-100 tracking-tight">{value}</div>
        {subtitle && <div className="text-xs text-slate-400 mt-1">{subtitle}</div>}
      </div>
      {trend && (
        <div className="mt-3 flex items-center gap-1 text-xs">
          <span className={trendPositive ? 'text-emerald-400' : 'text-red-400'}>
            {trend}
          </span>
          <span className="text-slate-500">vs last month</span>
        </div>
      )}
    </div>
  );
};

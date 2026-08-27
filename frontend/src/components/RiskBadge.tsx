import React from 'react';

interface RiskBadgeProps {
  level?: string;
  score?: number;
  showScore?: boolean;
}

export const RiskBadge: React.FC<RiskBadgeProps> = ({ level = 'LOW', score, showScore = true }) => {
  const getStyle = (lvl: string) => {
    switch (lvl.toUpperCase()) {
      case 'CRITICAL':
        return 'bg-red-950/80 text-red-400 border-red-500/50 shadow-red-900/20';
      case 'HIGH':
        return 'bg-orange-950/80 text-orange-400 border-orange-500/50 shadow-orange-900/20';
      case 'MEDIUM':
        return 'bg-amber-950/80 text-amber-400 border-amber-500/50 shadow-amber-900/20';
      case 'LOW':
      default:
        return 'bg-emerald-950/80 text-emerald-400 border-emerald-500/50 shadow-emerald-900/20';
    }
  };

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border shadow-sm ${getStyle(level)}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
      {level.toUpperCase()}
      {showScore && score !== undefined && <span className="opacity-75">({score})</span>}
    </span>
  );
};

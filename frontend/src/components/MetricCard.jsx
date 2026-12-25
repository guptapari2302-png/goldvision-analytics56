import React from 'react';
import { ArrowUpRight, ArrowDownRight, HelpCircle } from 'lucide-react';

export default function MetricCard({
  title,
  value,
  subtitle,
  change,
  changeType = 'neutral', // 'positive', 'negative', 'neutral'
  icon: Icon,
  badge,
  tooltip
}) {
  const isPos = changeType === 'positive' || (typeof change === 'number' && change >= 0);
  const isNeg = changeType === 'negative' || (typeof change === 'number' && change < 0);

  return (
    <div className="bg-[#0b1220]/80 backdrop-blur-md rounded-2xl p-5 border border-amber-500/20 hover:border-amber-500/40 transition-all duration-300 gold-border-glow relative overflow-hidden group">
      {/* Subtle background glow */}
      <div className="absolute -top-12 -right-12 w-28 h-28 bg-amber-500/5 rounded-full blur-2xl group-hover:bg-amber-500/10 transition-colors pointer-events-none"></div>

      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center space-x-1.5">
          <span>{title}</span>
          {tooltip && (
            <span title={tooltip} className="cursor-help text-slate-400 hover:text-amber-400">
              <HelpCircle className="w-3.5 h-3.5" />
            </span>
          )}
        </span>
        {Icon && (
          <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform">
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>

      <div className="flex items-baseline space-x-2 my-1">
        <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-mono">
          {value}
        </h3>
        {badge && (
          <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 font-mono">
            {badge}
          </span>
        )}
      </div>

      <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-800/80 text-xs">
        {change !== undefined && change !== null ? (
          <div className="flex items-center space-x-1">
            <span
              className={`flex items-center font-mono font-semibold px-2 py-0.5 rounded ${
                isPos
                  ? 'text-emerald-400 bg-emerald-950/60 border border-emerald-500/30'
                  : isNeg
                  ? 'text-rose-400 bg-rose-950/60 border border-rose-500/30'
                  : 'text-slate-400 bg-slate-800'
              }`}
            >
              {isPos && <ArrowUpRight className="w-3 h-3 mr-0.5" />}
              {isNeg && <ArrowDownRight className="w-3 h-3 mr-0.5" />}
              {typeof change === 'number' ? `${change > 0 ? '+' : ''}${change}%` : change}
            </span>
            {subtitle && <span className="text-slate-400 ml-1.5">{subtitle}</span>}
          </div>
        ) : (
          subtitle && <span className="text-slate-400">{subtitle}</span>
        )}
      </div>
    </div>
  );
}

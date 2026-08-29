import React from 'react';
import { useApp } from '../../context/AppContext';
import { formatLatency } from '../../utils/formatters';
import { Zap, Activity, Clock } from 'lucide-react';

export const StatusBar: React.FC = () => {
  const {
    lastLatencyUs,
    activeAlgo,
    activeMetric,
    topK,
    items,
    systemStatus,
    isSearching,
  } = useApp();

  return (
    <footer className="h-8 border-t border-slate-800/80 bg-dark-950 px-4 flex items-center justify-between text-[11px] font-mono text-slate-400 select-none flex-shrink-0 z-20">
      {/* Left: Engine stats */}
      <div className="flex items-center gap-4">
        <span className="flex items-center gap-1.5 text-slate-300">
          <Activity className="w-3 h-3 text-cyan-400" />
          Active: <strong className="text-white uppercase">{activeAlgo}</strong> (Metric:{' '}
          <strong className="text-white capitalize">{activeMetric}</strong>, K={topK})
        </span>

        <span className="hidden sm:inline text-slate-600">|</span>

        <span className="hidden sm:inline">
          Indexed: <strong className="text-slate-200">{items.length}</strong> points ·{' '}
          <strong className="text-slate-200">{systemStatus?.docCount || 0}</strong> document chunks
        </span>
      </div>

      {/* Right: Latency indicator */}
      <div className="flex items-center gap-3">
        {isSearching && (
          <span className="flex items-center gap-1 text-cyan-400 animate-pulse">
            <Clock className="w-3 h-3 animate-spin" />
            Traversing index…
          </span>
        )}

        {lastLatencyUs !== null && !isSearching && (
          <span className="flex items-center gap-1 text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
            <Zap className="w-3 h-3" />
            Query Latency: <strong className="font-bold">{formatLatency(lastLatencyUs)}</strong>
          </span>
        )}
      </div>
    </footer>
  );
};

import React from 'react';
import {
  Layers,
  Cpu,
  Database,
  RefreshCw,
  Zap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Badge } from '../common/Badge';

export const AppHeader: React.FC = () => {
  const {
    systemStatus,
    items,
    isBackendConnected,
    refreshStatus,
    refreshItems,
  } = useApp();

  const [isRefreshing, setIsRefreshing] = React.useState(false);

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    await Promise.allSettled([refreshStatus(), refreshItems()]);
    setTimeout(() => setIsRefreshing(false), 500);
  };

  return (
    <header className="h-16 border-b border-slate-800/80 bg-dark-900/80 backdrop-blur-md px-6 flex items-center justify-between flex-shrink-0 z-30 sticky top-0">
      {/* Brand Logo & Title */}
      <div className="flex items-center gap-3.5">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 via-indigo-500 to-purple-600 flex items-center justify-center shadow-glow-cyan">
          <Layers className="w-5 h-5 text-dark-950 stroke-[2.5]" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-base font-bold text-white tracking-tight flex items-center gap-1.5">
              VectorDB <span className="text-brand-cyan">Studio</span>
            </h1>
            <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-brand-cyan/10 text-brand-cyan border border-brand-cyan/20">
              v1.0 C++ HNSW
            </span>
          </div>
          <p className="text-[11px] text-slate-400 font-mono">
            High-Performance Multi-Index Vector Engine & RAG
          </p>
        </div>
      </div>

      {/* Center Status Badges */}
      <div className="hidden lg:flex items-center gap-3">
        {/* Backend Status */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-dark-950/80 border border-slate-800">
          <div
            className={`w-2 h-2 rounded-full ${
              isBackendConnected ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'
            }`}
          />
          <span className="text-xs font-medium text-slate-300">
            {isBackendConnected ? 'Engine: 8080 Active' : 'Engine: Disconnected'}
          </span>
        </div>

        {/* Ollama Status */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-dark-950/80 border border-slate-800">
          <Cpu
            className={`w-3.5 h-3.5 ${
              systemStatus?.ollamaAvailable ? 'text-emerald-400' : 'text-amber-400'
            }`}
          />
          <span className="text-xs font-medium text-slate-300">
            Ollama:{' '}
            {systemStatus?.ollamaAvailable ? (
              <span className="text-emerald-400 font-mono">
                {systemStatus.embedModel} + {systemStatus.genModel}
              </span>
            ) : (
              <span className="text-amber-400">Offline</span>
            )}
          </span>
        </div>

        {/* Vectors & Dims */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-dark-950/80 border border-slate-800">
          <Database className="w-3.5 h-3.5 text-cyan-400" />
          <span className="text-xs font-mono text-slate-300">
            <strong className="text-white font-bold">{items.length}</strong> vectors ·{' '}
            <span className="text-cyan-400">16D</span> demo |{' '}
            <strong className="text-white font-bold">{systemStatus?.docCount || 0}</strong> docs
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2.5">
        <button
          onClick={handleManualRefresh}
          className="p-2 rounded-lg bg-dark-800 hover:bg-dark-750 text-slate-400 hover:text-white border border-slate-700/60 transition-all hover:shadow-sm"
          title="Refresh Engine State"
        >
          <RefreshCw
            className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-brand-cyan' : ''}`}
          />
        </button>

        <Badge variant="cyan" size="sm" className="hidden sm:inline-flex">
          <Zap className="w-3 h-3 text-cyan-400" />
          Sub-Millisecond Search
        </Badge>
      </div>
    </header>
  );
};

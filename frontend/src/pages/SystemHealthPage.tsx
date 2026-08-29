import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import {
  HeartPulse,
  Cpu,
  RefreshCw,
  Server,
  Terminal,
} from 'lucide-react';

export const SystemHealthPage: React.FC = () => {
  const { systemStatus, systemStats, isBackendConnected, refreshStatus, addToast } = useApp();
  const [isPinging, setIsPinging] = useState<boolean>(false);

  const handlePing = async () => {
    setIsPinging(true);
    await refreshStatus();
    setTimeout(() => {
      setIsPinging(false);
      addToast({
        type: 'info',
        title: 'Diagnostics Refreshed',
        message: 'Engine and Ollama telemetry updated.',
      });
    }, 400);
  };

  return (
    <div className="flex flex-col gap-6 max-w-6xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <HeartPulse className="w-6 h-6 text-brand-cyan" />
            Engine & Diagnostics Console
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Real-time telemetry from the C++ VectorDB engine and local Ollama model daemon.
          </p>
        </div>

        <Button
          variant="secondary"
          size="md"
          isLoading={isPinging}
          onClick={handlePing}
          leftIcon={<RefreshCw className="w-4 h-4" />}
        >
          Ping Engine
        </Button>
      </div>

      {/* Primary Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* C++ Vector Engine Card */}
        <div className="p-6 rounded-2xl bg-dark-900 border border-slate-800 shadow-xl flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                <Server className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">C++ VectorDB Core</h3>
                <span className="text-xs font-mono text-slate-400">Port :8080 (httplib / STL)</span>
              </div>
            </div>
            <Badge variant={isBackendConnected ? 'emerald' : 'rose'} size="md" dot>
              {isBackendConnected ? 'Online & Healthy' : 'Offline'}
            </Badge>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-800/80 text-xs font-mono">
            <div className="p-3 bg-dark-950 rounded-xl border border-slate-800">
              <span className="text-slate-400">Indexed Points</span>
              <div className="text-lg font-bold text-white mt-1">
                {systemStats?.count || 0} vectors
              </div>
            </div>
            <div className="p-3 bg-dark-950 rounded-xl border border-slate-800">
              <span className="text-slate-400">Demo Dimension</span>
              <div className="text-lg font-bold text-cyan-400 mt-1">
                {systemStats?.dims || 16}D Space
              </div>
            </div>
            <div className="p-3 bg-dark-950 rounded-xl border border-slate-800">
              <span className="text-slate-400">Supported Algorithims</span>
              <div className="text-xs font-bold text-slate-200 mt-1">
                HNSW, KD-Tree, BruteForce
              </div>
            </div>
            <div className="p-3 bg-dark-950 rounded-xl border border-slate-800">
              <span className="text-slate-400">Distance Metrics</span>
              <div className="text-xs font-bold text-slate-200 mt-1">
                Cosine, Euclidean, Manhattan
              </div>
            </div>
          </div>
        </div>

        {/* Ollama AI Subsystem Card */}
        <div className="p-6 rounded-2xl bg-dark-900 border border-slate-800 shadow-xl flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
                <Cpu className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Local Ollama Daemon</h3>
                <span className="text-xs font-mono text-slate-400">Port :11434 (REST API)</span>
              </div>
            </div>
            <Badge variant={systemStatus?.ollamaAvailable ? 'emerald' : 'amber'} size="md" dot>
              {systemStatus?.ollamaAvailable ? 'Connected' : 'Offline'}
            </Badge>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-800/80 text-xs font-mono">
            <div className="p-3 bg-dark-950 rounded-xl border border-slate-800">
              <span className="text-slate-400">Embedding Model</span>
              <div className="text-xs font-bold text-emerald-400 mt-1 truncate">
                {systemStatus?.embedModel || 'nomic-embed-text'}
              </div>
            </div>
            <div className="p-3 bg-dark-950 rounded-xl border border-slate-800">
              <span className="text-slate-400">Generation Model</span>
              <div className="text-xs font-bold text-purple-400 mt-1 truncate">
                {systemStatus?.genModel || 'llama3.2'}
              </div>
            </div>
            <div className="p-3 bg-dark-950 rounded-xl border border-slate-800">
              <span className="text-slate-400">RAG Document Chunks</span>
              <div className="text-lg font-bold text-white mt-1">
                {systemStatus?.docCount || 0}
              </div>
            </div>
            <div className="p-3 bg-dark-950 rounded-xl border border-slate-800">
              <span className="text-slate-400">Doc Vector Dims</span>
              <div className="text-lg font-bold text-white mt-1">
                {systemStatus?.docDims ? `${systemStatus.docDims}D` : 'Dynamic'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Setup & CLI Quick Start Guide */}
      <div className="p-6 rounded-2xl bg-dark-900 border border-slate-800 flex flex-col gap-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Terminal className="w-4 h-4 text-brand-cyan" />
          Ollama Quick-Start Commands (for full RAG AI functionality)
        </h3>
        <p className="text-xs text-slate-400 leading-relaxed">
          If Ollama is not yet active on your local machine, run the following commands in your
          terminal to download the neural models:
        </p>

        <div className="flex flex-col gap-2 font-mono text-xs text-slate-300">
          <div className="p-3 bg-dark-950 rounded-xl border border-slate-800 flex items-center justify-between">
            <code>ollama pull nomic-embed-text</code>
            <span className="text-[10px] text-slate-500">Embedding model (768D)</span>
          </div>
          <div className="p-3 bg-dark-950 rounded-xl border border-slate-800 flex items-center justify-between">
            <code>ollama pull llama3.2</code>
            <span className="text-[10px] text-slate-500">Fast reasoning LLM</span>
          </div>
          <div className="p-3 bg-dark-950 rounded-xl border border-slate-800 flex items-center justify-between">
            <code>ollama serve</code>
            <span className="text-[10px] text-slate-500">Starts REST API daemon on port 11434</span>
          </div>
        </div>
      </div>
    </div>
  );
};

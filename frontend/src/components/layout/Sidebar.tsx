import React from 'react';
import {
  Compass,
  Database,
  Network,
  Activity,
  BookOpen,
  Bot,
  HeartPulse,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { NavTab } from '../../context/AppContext';
import { clsx } from 'clsx';

interface NavItem {
  id: NavTab;
  label: string;
  sublabel: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

export const Sidebar: React.FC = () => {
  const { activeTab, setActiveTab, items, systemStatus } = useApp();

  const navItems: NavItem[] = [
    {
      id: 'dashboard',
      label: 'Semantic Space',
      sublabel: '2D PCA & Vector Map',
      icon: Compass,
    },
    {
      id: 'vectors',
      label: 'Vector Explorer',
      sublabel: 'Dataset & Ingestion',
      icon: Database,
      badge: items.length.toString(),
    },
    {
      id: 'hnsw',
      label: 'HNSW Graph',
      sublabel: 'Multi-Layer Hierarchy',
      icon: Network,
    },
    {
      id: 'benchmark',
      label: 'Benchmark Suite',
      sublabel: 'HNSW vs KD-Tree vs Brute',
      icon: Activity,
    },
    {
      id: 'knowledge',
      label: 'Knowledge Base',
      sublabel: 'Document Ingestion & Chunks',
      icon: BookOpen,
      badge: systemStatus?.docCount ? systemStatus.docCount.toString() : '0',
    },
    {
      id: 'rag',
      label: 'RAG AI Studio',
      sublabel: 'Semantic Question Answering',
      icon: Bot,
    },
    {
      id: 'health',
      label: 'Engine & Ollama',
      sublabel: 'Hardware & Models',
      icon: HeartPulse,
    },
  ];

  return (
    <aside className="w-64 border-r border-slate-800/80 bg-dark-900/60 backdrop-blur-md flex flex-col flex-shrink-0 z-20 select-none">
      {/* Navigation Group */}
      <div className="p-3.5 space-y-1 flex-1 overflow-y-auto">
        <div className="px-3 py-2 text-[10px] font-mono uppercase tracking-wider text-slate-500 font-semibold">
          Engine Workspaces
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={clsx(
                'w-full flex items-center justify-between p-2.5 rounded-xl text-left transition-all duration-200 group relative',
                isActive
                  ? 'bg-dark-800 border border-brand-cyan/30 text-white shadow-glow-cyan/20'
                  : 'hover:bg-dark-800/50 text-slate-400 hover:text-slate-200 border border-transparent'
              )}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={clsx(
                    'p-2 rounded-lg transition-colors',
                    isActive
                      ? 'bg-brand-cyan/15 text-brand-cyan'
                      : 'bg-dark-950/70 text-slate-400 group-hover:text-white group-hover:bg-dark-950'
                  )}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div
                    className={clsx(
                      'text-xs font-semibold tracking-wide truncate',
                      isActive ? 'text-white' : 'text-slate-300'
                    )}
                  >
                    {item.label}
                  </div>
                  <div className="text-[10px] text-slate-500 truncate mt-0.5 font-mono">
                    {item.sublabel}
                  </div>
                </div>
              </div>

              {item.badge && (
                <span
                  className={clsx(
                    'text-[10px] font-mono px-2 py-0.5 rounded-full font-bold',
                    isActive
                      ? 'bg-brand-cyan/20 text-brand-cyan'
                      : 'bg-dark-950 text-slate-500 group-hover:text-slate-300'
                  )}
                >
                  {item.badge}
                </span>
              )}

              {isActive && (
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-brand-cyan rounded-l" />
              )}
            </button>
          );
        })}
      </div>

      {/* Footer Info in Sidebar */}
      <div className="p-4 border-t border-slate-800/80 bg-dark-950/50">
        <div className="p-3 rounded-xl bg-dark-900 border border-slate-800/80">
          <div className="flex items-center justify-between text-xs font-medium text-slate-300 mb-1">
            <span>Index Mode</span>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-purple-500/10 text-purple-400 border border-purple-500/20">
              HNSW M=16
            </span>
          </div>
          <p className="text-[11px] text-slate-400 leading-tight">
            Logarithmic graph traversal for nearest-neighbor retrieval.
          </p>
        </div>
      </div>
    </aside>
  );
};

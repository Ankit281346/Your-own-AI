import React from 'react';
import { useApp } from '../../context/AppContext';
import { getCategoryStyle, formatLatency, formatDistance } from '../../utils/formatters';
import { EmbeddingSparkline } from '../common/EmbeddingSparkline';
import { Trash2 } from 'lucide-react';

export const SearchResultsList: React.FC = () => {
  const {
    searchHits,
    lastLatencyUs,
    activeAlgo,
    activeMetric,
    topK,
    deleteVectorItem,
    selectedVector,
    setSelectedVector,
    hoveredVectorId,
    setHoveredVectorId,
  } = useApp();

  return (
    <div className="flex flex-col gap-4">
      {/* Latency Header Banner */}
      <div className="p-4 rounded-xl bg-dark-900 border border-slate-800 flex items-center justify-between">
        <div>
          <div className="text-[10px] font-mono uppercase text-slate-400">Search Latency</div>
          <div className="text-2xl font-bold font-mono text-cyan-400 mt-0.5">
            {lastLatencyUs !== null ? formatLatency(lastLatencyUs) : '—'}
          </div>
        </div>
        <div className="text-right">
          <div className="text-[10px] font-mono uppercase text-slate-500">Retrieval Specs</div>
          <div className="text-xs font-mono text-slate-300 mt-0.5">
            <span className="text-white font-bold uppercase">{activeAlgo}</span> ·{' '}
            <span className="capitalize">{activeMetric}</span> · K={topK}
          </div>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-slate-400 px-1">
        <span className="font-semibold uppercase tracking-wider text-[11px] font-mono">
          Top Nearest Matches ({searchHits.length})
        </span>
      </div>

      {/* Results Cards List */}
      <div className="flex flex-col gap-2.5 max-h-[460px] overflow-y-auto pr-1">
        {searchHits.length === 0 ? (
          <div className="p-8 text-center rounded-xl border border-dashed border-slate-800 bg-dark-950/40 text-slate-500 text-xs">
            Run a vector search or click a preset to inspect nearest neighbors.
          </div>
        ) : (
          searchHits.map((hit, index) => {
            const catStyle = getCategoryStyle(hit.category);
            const isSelected = selectedVector?.id === hit.id;
            const isHovered = hoveredVectorId === hit.id;

            return (
              <div
                key={hit.id}
                onMouseEnter={() => setHoveredVectorId(hit.id)}
                onMouseLeave={() => setHoveredVectorId(null)}
                onClick={() => setSelectedVector(hit)}
                className={`p-3.5 rounded-xl border transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? 'bg-dark-800 border-brand-cyan shadow-glow-cyan/20'
                    : isHovered
                    ? 'bg-dark-850 border-slate-700'
                    : 'bg-dark-900/80 border-slate-800/80 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono font-bold text-cyan-400 bg-cyan-400/10 px-1.5 py-0.5 rounded border border-cyan-400/20">
                      #{index + 1}
                    </span>
                    <span
                      className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full font-bold"
                      style={{
                        backgroundColor: `${catStyle.hex}18`,
                        color: catStyle.hex,
                        border: `1px solid ${catStyle.hex}33`,
                      }}
                    >
                      {hit.category}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-slate-300">
                      dist: <span className="text-brand-cyan">{formatDistance(hit.distance)}</span>
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteVectorItem(hit.id);
                      }}
                      className="p-1 text-slate-500 hover:text-rose-400 rounded hover:bg-rose-500/10 transition-colors"
                      title="Delete Vector"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <p className="text-xs font-medium text-slate-200 mb-2 leading-relaxed">
                  {hit.metadata}
                </p>

                <div className="pt-2 border-t border-slate-800/60">
                  <EmbeddingSparkline embedding={hit.embedding} height={32} showLabels={false} />
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

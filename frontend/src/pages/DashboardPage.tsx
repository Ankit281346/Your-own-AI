import React from 'react';
import { PcaCanvas2D } from '../components/visualizer/PcaCanvas2D';
import { SearchControlBar } from '../components/visualizer/SearchControlBar';
import { SearchResultsList } from '../components/visualizer/SearchResultsList';
import { useApp } from '../context/AppContext';
import { EmbeddingSparkline } from '../components/common/EmbeddingSparkline';
import { getCategoryStyle } from '../utils/formatters';
import { X } from 'lucide-react';
import { Button } from '../components/common/Button';

export const DashboardPage: React.FC = () => {
  const { selectedVector, setSelectedVector } = useApp();

  return (
    <div className="flex flex-col gap-6">
      {/* Search Input & Controls */}
      <SearchControlBar />

      {/* Main Grid: 2D Canvas Visualizer (8 cols) + Search Results (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch min-h-[520px]">
        {/* Left Column: 2D PCA Semantic Map (8 cols) */}
        <div className="lg:col-span-8 flex flex-col min-h-[480px]">
          <PcaCanvas2D />
        </div>

        {/* Right Column: Search Results List (4 cols) */}
        <div className="lg:col-span-4 flex flex-col">
          <SearchResultsList />
        </div>
      </div>

      {/* Selected Vector Deep Inspection Bar / Card */}
      {selectedVector && (
        <div className="p-5 rounded-2xl bg-dark-900 border border-brand-cyan/40 shadow-glow-cyan/20 flex flex-col gap-4 animate-slide-up">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 flex items-center justify-center font-mono font-bold text-xs">
                #{selectedVector.id}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-bold text-white">{selectedVector.metadata}</h4>
                  <span
                    className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full font-bold"
                    style={{
                      backgroundColor: `${getCategoryStyle(selectedVector.category).hex}22`,
                      color: getCategoryStyle(selectedVector.category).hex,
                    }}
                  >
                    {selectedVector.category}
                  </span>
                </div>
                <p className="text-xs text-slate-400 font-mono mt-0.5">
                  Selected Vector Point · 16D Continuous Embedding
                </p>
              </div>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedVector(null)}
              leftIcon={<X className="w-4 h-4" />}
            >
              Deselect
            </Button>
          </div>

          <div className="pt-2 border-t border-slate-800">
            <EmbeddingSparkline embedding={selectedVector.embedding} height={54} />
          </div>
        </div>
      )}
    </div>
  );
};

import React from 'react';
import { Search, Zap } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button } from '../common/Button';
import type { AlgorithmType, MetricType } from '../../types';

export const SearchControlBar: React.FC = () => {
  const {
    searchQueryText,
    setSearchQueryText,
    activeAlgo,
    setActiveAlgo,
    activeMetric,
    setActiveMetric,
    topK,
    setTopK,
    performSearch,
    isSearching,
  } = useApp();

  const presets = [
    'Dynamic Programming',
    'Binary Search Tree',
    'Linear Algebra',
    'Neapolitan Pizza',
    'Basketball',
    'Ramen Soup',
  ];

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      performSearch();
    }
  };

  const handlePresetClick = (preset: string) => {
    setSearchQueryText(preset);
    performSearch(preset);
  };

  const algorithms: { id: AlgorithmType; label: string; desc: string }[] = [
    { id: 'hnsw', label: 'HNSW', desc: 'Hierarchical Navigable Small World' },
    { id: 'kdtree', label: 'KD-Tree', desc: 'Space-Partitioning Tree' },
    { id: 'bruteforce', label: 'Brute Force', desc: 'Exact Linear Scan' },
  ];

  const metrics: { id: MetricType; label: string }[] = [
    { id: 'cosine', label: 'Cosine Similarity' },
    { id: 'euclidean', label: 'Euclidean (L2)' },
    { id: 'manhattan', label: 'Manhattan (L1)' },
  ];

  return (
    <div className="bg-dark-900 border border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col gap-4 shadow-xl">
      {/* Search Input Field */}
      <div className="relative flex flex-col sm:flex-row items-stretch gap-2.5">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={searchQueryText}
            onChange={(e) => setSearchQueryText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type query to project embedding (e.g. binary tree, ramen, calculus, tennis)..."
            className="w-full pl-10 pr-4 py-2.5 bg-dark-950 border border-slate-800 focus:border-brand-cyan rounded-xl text-sm text-white placeholder-slate-500 outline-none transition-colors"
          />
        </div>

        <Button
          variant="primary"
          size="md"
          isLoading={isSearching}
          onClick={() => performSearch()}
          leftIcon={<Zap className="w-4 h-4 text-dark-950 fill-current" />}
          className="sm:w-auto w-full"
        >
          ⚡ Query Vector
        </Button>
      </div>

      {/* Query Suggestions / Presets */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-mono text-slate-500 mr-1">Suggestions:</span>
        {presets.map((preset) => (
          <button
            key={preset}
            onClick={() => handlePresetClick(preset)}
            className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-dark-950 hover:bg-dark-800 text-slate-400 hover:text-cyan-300 border border-slate-800/80 hover:border-cyan-500/30 transition-colors"
          >
            {preset}
          </button>
        ))}
      </div>

      {/* Algorithm, Distance Metric & Top-K Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-slate-800/80">
        {/* Algorithm Tabs */}
        <div>
          <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1.5 font-semibold">
            Search Algorithm
          </label>
          <div className="grid grid-cols-3 gap-1 bg-dark-950 p-1 rounded-xl border border-slate-800">
            {algorithms.map((algo) => (
              <button
                key={algo.id}
                onClick={() => setActiveAlgo(algo.id)}
                className={`py-1.5 px-2 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                  activeAlgo === algo.id
                    ? 'bg-brand-cyan text-dark-950 shadow-glow-cyan/50'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                title={algo.desc}
              >
                {algo.label}
              </button>
            ))}
          </div>
        </div>

        {/* Metric Selector */}
        <div>
          <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1.5 font-semibold">
            Distance Metric
          </label>
          <select
            value={activeMetric}
            onChange={(e) => setActiveMetric(e.target.value as MetricType)}
            className="w-full py-2 px-3 bg-dark-950 border border-slate-800 rounded-xl text-xs text-slate-200 outline-none focus:border-brand-cyan cursor-pointer transition-colors"
          >
            {metrics.map((m) => (
              <option key={m.id} value={m.id} className="bg-dark-900 text-slate-200">
                {m.label}
              </option>
            ))}
          </select>
        </div>

        {/* Top-K Slider */}
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label className="text-[11px] font-mono uppercase text-slate-400 font-semibold">
              Top-K Neighbors
            </label>
            <span className="text-xs font-mono font-bold text-brand-cyan bg-brand-cyan/10 px-2 py-0.5 rounded border border-brand-cyan/20">
              K = {topK}
            </span>
          </div>
          <input
            type="range"
            min="1"
            max="10"
            value={topK}
            onChange={(e) => setTopK(parseInt(e.target.value))}
            className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-dark-950 rounded-lg appearance-none"
          />
        </div>
      </div>
    </div>
  );
};

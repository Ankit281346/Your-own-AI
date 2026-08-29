import React from 'react';
import { HnswLayerInspector } from '../components/hnsw/HnswLayerInspector';
import { Network } from 'lucide-react';

export const HnswInspectorPage: React.FC = () => {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2.5">
          <Network className="w-6 h-6 text-brand-cyan" />
          HNSW Graph Architecture Inspector
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Explore the hierarchical multi-layer skip-graph structure, entry points, and edge distributions.
        </p>
      </div>

      <HnswLayerInspector />
    </div>
  );
};

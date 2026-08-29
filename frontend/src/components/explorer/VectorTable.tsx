import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { getCategoryStyle } from '../../utils/formatters';
import { EmbeddingSparkline } from '../common/EmbeddingSparkline';
import { Button } from '../common/Button';
import { Plus, Search, Trash2, Database, Eye } from 'lucide-react';
import { InsertVectorModal } from './InsertVectorModal';
import type { VectorItem } from '../../types';

export const VectorTable: React.FC = () => {
  const { items, deleteVectorItem, selectedVector, setSelectedVector } = useApp();

  const [filterCat, setFilterCat] = useState<string>('all');
  const [filterSearch, setFilterSearch] = useState<string>('');
  const [isInsertModalOpen, setIsInsertModalOpen] = useState<boolean>(false);
  const [inspectItem, setInspectItem] = useState<VectorItem | null>(null);

  const categories = [
    { id: 'all', label: 'All Categories' },
    { id: 'cs', label: 'CS & Algorithms' },
    { id: 'math', label: 'Mathematics' },
    { id: 'food', label: 'Food' },
    { id: 'sports', label: 'Sports' },
    { id: 'doc', label: 'RAG Documents' },
  ];

  const filteredItems = items.filter((item) => {
    const matchesCat = filterCat === 'all' || item.category.toLowerCase() === filterCat;
    const matchesSearch =
      item.metadata.toLowerCase().includes(filterSearch.toLowerCase()) ||
      item.id.toString().includes(filterSearch);
    return matchesCat && matchesSearch;
  });

  return (
    <div className="flex flex-col gap-6">
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
            <Database className="w-5 h-5 text-brand-cyan" />
            Vector Collection ({items.length})
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Indexed items with high-dimensional 16D coordinates & categorical labels.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          onClick={() => setIsInsertModalOpen(true)}
          leftIcon={<Plus className="w-4 h-4" />}
        >
          Insert Vector
        </Button>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-dark-900 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shadow-lg">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={filterSearch}
            onChange={(e) => setFilterSearch(e.target.value)}
            placeholder="Search vectors by description or ID…"
            className="w-full pl-10 pr-4 py-2 bg-dark-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 outline-none focus:border-brand-cyan"
          />
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setFilterCat(c.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
                filterCat === c.id
                  ? 'bg-brand-cyan text-dark-950 font-bold shadow-glow-cyan/30'
                  : 'bg-dark-950 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Vectors Table / Card Grid */}
      <div className="bg-dark-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-dark-950/60 text-[11px] font-mono text-slate-400 uppercase tracking-wider">
                <th className="py-3.5 px-4 font-semibold w-16">ID</th>
                <th className="py-3.5 px-4 font-semibold w-32">Category</th>
                <th className="py-3.5 px-4 font-semibold">Description / Metadata</th>
                <th className="py-3.5 px-4 font-semibold w-64">16D Embedding Profile</th>
                <th className="py-3.5 px-4 font-semibold w-24 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-500 font-mono">
                    No matching vectors found.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const catStyle = getCategoryStyle(item.category);
                  const isSelected = selectedVector?.id === item.id;

                  return (
                    <tr
                      key={item.id}
                      onClick={() => setSelectedVector(item)}
                      className={`hover:bg-dark-800/40 transition-colors cursor-pointer ${
                        isSelected ? 'bg-dark-800/60' : ''
                      }`}
                    >
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-300">
                        #{item.id}
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full font-bold inline-block"
                          style={{
                            backgroundColor: `${catStyle.hex}18`,
                            color: catStyle.hex,
                            border: `1px solid ${catStyle.hex}33`,
                          }}
                        >
                          {item.category}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 font-medium text-slate-200">
                        {item.metadata}
                      </td>

                      <td className="py-3.5 px-4">
                        <EmbeddingSparkline embedding={item.embedding} height={28} showLabels={false} />
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => setInspectItem(item)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-400 hover:bg-cyan-500/10 transition-colors"
                            title="Inspect Vector Coordinates"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => deleteVectorItem(item.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                            title="Delete Vector"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Vector Ingestion Modal */}
      <InsertVectorModal
        isOpen={isInsertModalOpen}
        onClose={() => setIsInsertModalOpen(false)}
      />

      {/* Inspect Item Modal */}
      {inspectItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-dark-950/80 backdrop-blur-sm" onClick={() => setInspectItem(null)} />
          <div className="relative w-full max-w-lg bg-dark-900 border border-slate-800 rounded-2xl p-6 shadow-2xl z-10 animate-slide-up flex flex-col gap-4">
            <div className="flex justify-between items-center pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-bold text-white">Vector #{inspectItem.id}</span>
                <span
                  className="text-[10px] font-mono uppercase px-2 py-0.5 rounded font-bold"
                  style={{
                    backgroundColor: `${getCategoryStyle(inspectItem.category).hex}22`,
                    color: getCategoryStyle(inspectItem.category).hex,
                  }}
                >
                  {inspectItem.category}
                </span>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setInspectItem(null)}>
                Close
              </Button>
            </div>

            <p className="text-sm font-medium text-white">{inspectItem.metadata}</p>

            <div className="p-4 rounded-xl bg-dark-950 border border-slate-800">
              <EmbeddingSparkline embedding={inspectItem.embedding} height={60} />
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-[11px] font-mono text-slate-400 uppercase font-semibold">
                Raw Coordinate Array (16-D):
              </span>
              <pre className="p-3 bg-dark-950 rounded-xl border border-slate-800 text-[11px] font-mono text-cyan-300 overflow-x-auto">
                {JSON.stringify(inspectItem.embedding, null, 2)}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

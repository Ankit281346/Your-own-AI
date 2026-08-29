import React, { useEffect, useState } from 'react';
import api from '../../api/client';
import type { DocSummary } from '../../types';
import { useApp } from '../../context/AppContext';
import { Button } from '../common/Button';
import { InsertDocModal } from './InsertDocModal';
import {
  BookOpen,
  Plus,
  Trash2,
  Cpu,
  FileText,
  RefreshCw,
  Search,
  Layers,
} from 'lucide-react';

export const DocumentManager: React.FC = () => {
  const { systemStatus, refreshStatus, addToast } = useApp();

  const [docs, setDocs] = useState<DocSummary[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');

  const fetchDocs = async () => {
    setIsLoading(true);
    try {
      const data = await api.getDocList();
      setDocs(data);
      await refreshStatus();
    } catch (err) {
      console.error('Failed to load doc list:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDocs();
  }, []);

  const handleDeleteDoc = async (id: number) => {
    try {
      const res = await api.deleteDoc(id);
      if (res.ok) {
        addToast({
          type: 'success',
          title: 'Document Removed',
          message: `Document chunk #${id} deleted from vector store.`,
        });
        setDocs((prev) => prev.filter((d) => d.id !== id));
        await refreshStatus();
      }
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Delete Failed',
        message: err.message || 'Server error',
      });
    }
  };

  const filteredDocs = docs.filter(
    (d) =>
      d.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.preview.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalWords = docs.reduce((sum, d) => sum + (d.words || 0), 0);

  return (
    <div className="flex flex-col gap-6">
      {/* Knowledge Base Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-emerald-400" />
            Neural Knowledge Base ({docs.length} chunks)
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Real high-dimensional document chunks embedded via local Ollama embeddings for RAG retrieval.
          </p>
        </div>

        <Button
          variant="emerald"
          size="md"
          onClick={() => setIsModalOpen(true)}
          leftIcon={<Plus className="w-4 h-4" />}
        >
          Embed Document
        </Button>
      </div>

      {/* Model & Storage Stats Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-dark-900 border border-slate-800 flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-mono text-slate-400">Total Indexed Words</div>
            <div className="text-xl font-bold font-mono text-white mt-0.5">{totalWords}</div>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-dark-900 border border-slate-800 flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-mono text-slate-400">Embedding Vector Dims</div>
            <div className="text-xl font-bold font-mono text-white mt-0.5">
              {systemStatus?.docDims ? `${systemStatus.docDims}D` : 'Dynamic (768D+)'}
            </div>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-dark-900 border border-slate-800 flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-mono text-slate-400">Active Embedder</div>
            <div className="text-sm font-bold font-mono text-white mt-0.5 truncate">
              {systemStatus?.embedModel || 'nomic-embed-text'}
            </div>
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-dark-900 border border-slate-800 rounded-2xl p-4 flex items-center gap-3 shadow-lg">
        <Search className="w-4 h-4 text-slate-400 ml-1" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Filter document chunks by title or content preview…"
          className="w-full bg-transparent border-none text-xs text-white placeholder-slate-500 outline-none"
        />
        <Button variant="ghost" size="sm" onClick={fetchDocs} leftIcon={<RefreshCw className="w-3.5 h-3.5" />}>
          Refresh
        </Button>
      </div>

      {/* Document Chunks Grid */}
      {isLoading ? (
        <div className="p-12 text-center text-slate-500 font-mono text-xs flex items-center justify-center gap-2">
          <RefreshCw className="w-4 h-4 animate-spin text-emerald-400" />
          Loading document corpus…
        </div>
      ) : filteredDocs.length === 0 ? (
        <div className="p-12 text-center rounded-2xl border border-dashed border-slate-800 bg-dark-900/30 flex flex-col items-center justify-center">
          <BookOpen className="w-8 h-8 text-slate-500 mb-3" />
          <h3 className="text-sm font-semibold text-white mb-1">Knowledge Base is Empty</h3>
          <p className="text-xs text-slate-400 max-w-sm mb-4">
            Embed markdown notes or technical docs to enable semantic AI chat and RAG retrieval.
          </p>
          <Button
            variant="emerald"
            size="sm"
            onClick={() => setIsModalOpen(true)}
            leftIcon={<Plus className="w-3.5 h-3.5" />}
          >
            Embed First Document
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredDocs.map((doc) => (
            <div
              key={doc.id}
              className="p-5 rounded-2xl bg-dark-900 border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between shadow-lg group"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20 font-semibold">
                    CHUNK #{doc.id}
                  </span>
                  <button
                    onClick={() => handleDeleteDoc(doc.id)}
                    className="p-1 text-slate-500 hover:text-rose-400 rounded hover:bg-rose-500/10 transition-colors"
                    title="Delete Chunk"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <h4 className="text-sm font-bold text-white mb-2 leading-snug">{doc.title}</h4>

                <p className="text-xs text-slate-400 leading-relaxed font-mono bg-dark-950 p-3 rounded-xl border border-slate-800/80 line-clamp-3">
                  "{doc.preview}"
                </p>
              </div>

              <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 pt-3 mt-3 border-t border-slate-800/80">
                <span>{doc.words} words</span>
                <span className="text-emerald-400/80 font-medium">HNSW Cosine</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Embed Modal */}
      <InsertDocModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchDocs}
      />
    </div>
  );
};

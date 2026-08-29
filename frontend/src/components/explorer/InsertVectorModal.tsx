import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { textToEmbedding } from '../../utils/embeddings';
import { EmbeddingSparkline } from '../common/EmbeddingSparkline';
import { useApp } from '../../context/AppContext';
import api from '../../api/client';
import { Plus } from 'lucide-react';

interface InsertVectorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const InsertVectorModal: React.FC<InsertVectorModalProps> = ({ isOpen, onClose }) => {
  const { addToast, refreshItems, refreshStatus } = useApp();

  const [metadata, setMetadata] = useState<string>('');
  const [category, setCategory] = useState<string>('cs');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Real-time embedding preview
  const liveEmbedding = React.useMemo(() => {
    return textToEmbedding(`${metadata} ${category}`);
  }, [metadata, category]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!metadata.trim()) {
      addToast({ type: 'warning', title: 'Input Required', message: 'Please enter a description.' });
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await api.insertVector(metadata.trim(), category, liveEmbedding);
      addToast({
        type: 'success',
        title: 'Vector Inserted',
        message: `Vector #${res.id} successfully indexed into HNSW, KD-Tree & BruteForce.`,
      });
      setMetadata('');
      onClose();
      await refreshItems();
      await refreshStatus();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Insert Failed',
        message: err.message || 'Server error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Ingest New Vector"
      subtitle="Adds a high-dimensional item to the HNSW graph & KD-Tree"
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            Vector Title / Description
          </label>
          <input
            type="text"
            value={metadata}
            onChange={(e) => setMetadata(e.target.value)}
            placeholder="e.g. Quicksort: divide and conquer partition algorithm"
            className="w-full px-3.5 py-2.5 bg-dark-950 border border-slate-800 focus:border-brand-cyan rounded-xl text-sm text-white outline-none transition-colors"
            autoFocus
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            Category Domain
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-dark-950 border border-slate-800 focus:border-brand-cyan rounded-xl text-sm text-white outline-none transition-colors"
          >
            <option value="cs">Computer Science & Algorithms</option>
            <option value="math">Mathematics & Equations</option>
            <option value="food">Food & Culinary Arts</option>
            <option value="sports">Sports & Competitive Games</option>
          </select>
        </div>

        {/* 16D Real-time Computed Coordinate Preview */}
        <div className="p-4 rounded-xl bg-dark-950 border border-slate-800 flex flex-col gap-2">
          <span className="text-[11px] font-mono uppercase text-slate-400 font-semibold">
            Computed 16-Dimensional Coordinates:
          </span>
          <EmbeddingSparkline embedding={liveEmbedding} height={52} />
        </div>

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
          <Button variant="ghost" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            type="submit"
            isLoading={isSubmitting}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Insert Vector
          </Button>
        </div>
      </form>
    </Modal>
  );
};

import React, { useState, useMemo } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { useApp } from '../../context/AppContext';
import api from '../../api/client';
import { textToEmbedding } from '../../utils/embeddings';
import { Sparkles, Cpu, AlertCircle } from 'lucide-react';

interface InsertDocModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const InsertDocModal: React.FC<InsertDocModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { addToast, systemStatus, refreshItems } = useApp();

  const [title, setTitle] = useState<string>('');
  const [text, setText] = useState<string>('');
  const [isEmbedding, setIsEmbedding] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const wordCount = useMemo(() => {
    if (!text.trim()) return 0;
    return text.trim().split(/\s+/).length;
  }, [text]);

  const estimatedChunks = useMemo(() => {
    if (wordCount <= 250) return wordCount > 0 ? 1 : 0;
    return Math.ceil((wordCount - 250) / 220) + 1;
  }, [wordCount]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!title.trim() || !text.trim()) {
      setErrorMessage('Please provide both a document title and body text.');
      return;
    }

    setIsEmbedding(true);
    try {
      const res = await api.insertDoc(title.trim(), text.trim());
      if (res.error) {
        setErrorMessage(res.error);
        return;
      }

      const emb16 = textToEmbedding(`${title} ${text}`);
      try {
        await api.insertVector(title.trim(), 'doc', emb16);
        await refreshItems();
      } catch {
        // non-fatal
      }

      addToast({
        type: 'success',
        title: 'Document Indexed',
        message: `Embedded ${res.chunks} chunk(s) (${res.dims}D) via Ollama nomic-embed-text.`,
      });

      setTitle('');
      setText('');
      onSuccess();
      onClose();
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to embed document via Ollama.');
    } finally {
      setIsEmbedding(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Embed & Index New Document"
      subtitle="Chunks content & embeds high-dimensional vectors via Ollama nomic-embed-text"
      maxWidth="xl"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {!systemStatus?.ollamaAvailable && (
          <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-2.5 text-xs text-amber-300">
            <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <strong className="font-semibold">Ollama Daemon Offline:</strong> To embed real
              documents, ensure Ollama is running on your machine (<code className="font-mono bg-dark-950 px-1 py-0.5 rounded">ollama serve</code>).
            </div>
          </div>
        )}

        {errorMessage && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
            {errorMessage}
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            Document Title / Topic
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Transformers & Self-Attention Mechanisms"
            className="w-full px-3.5 py-2.5 bg-dark-950 border border-slate-800 focus:border-brand-cyan rounded-xl text-sm text-white outline-none transition-colors"
            autoFocus
          />
        </div>

        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label className="text-xs font-semibold text-slate-300">
              Document Content
            </label>
            <div className="text-[11px] font-mono text-slate-400">
              <span>{wordCount} words</span> ·{' '}
              <span className="text-cyan-400 font-bold">~{estimatedChunks} chunk(s)</span>
            </div>
          </div>
          <textarea
            rows={7}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste your markdown notes, textbook chapter, lecture transcripts, or documentation here...&#10;&#10;Long texts are automatically chunked with sliding word windows and embedded using local neural models."
            className="w-full p-3.5 bg-dark-950 border border-slate-800 focus:border-brand-cyan rounded-xl text-xs text-white placeholder-slate-500 outline-none transition-colors leading-relaxed font-mono"
          />
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-800">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono">
            <Cpu className="w-3.5 h-3.5 text-cyan-400" />
            Model: <strong className="text-slate-200">nomic-embed-text</strong>
          </div>

          <div className="flex items-center gap-2.5">
            <Button variant="ghost" type="button" onClick={onClose}>
              Cancel
            </Button>
            <Button
              variant="emerald"
              type="submit"
              isLoading={isEmbedding}
              leftIcon={<Sparkles className="w-4 h-4" />}
            >
              ⚡ Embed & Insert
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
};

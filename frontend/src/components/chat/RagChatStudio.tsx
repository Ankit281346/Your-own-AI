import React, { useState, useRef, useEffect } from 'react';
import api from '../../api/client';
import type { ChatMessage } from '../../types';
import { useApp } from '../../context/AppContext';
import { Button } from '../common/Button';
import {
  Bot,
  Send,
  Sparkles,
  BookOpen,
  ChevronDown,
  ChevronUp,
  User,
} from 'lucide-react';

export const RagChatStudio: React.FC = () => {
  const { systemStatus, setQueryPoint } = useApp();

  const [inputQuestion, setInputQuestion] = useState<string>('');
  const [topK, setTopK] = useState<number>(3);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'Hello! I am your local RAG Assistant powered by VectorDB and Ollama. Ask me anything about your inserted documents, technical algorithms, or general knowledge.',
      model: systemStatus?.genModel || 'llama3.2',
      timestamp: new Date(),
    },
  ]);

  const [expandedContexts, setExpandedContexts] = useState<Record<string, boolean>>({});
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isGenerating]);

  const sampleQuestions = [
    'What is Dynamic Programming and memoization?',
    'How does the HNSW graph algorithm work?',
    'What are the key ingredients in Neapolitan pizza?',
    'Explain binary search tree lookup complexity',
  ];

  const handleAsk = async (questionToAsk?: string) => {
    const query = questionToAsk || inputQuestion;
    if (!query.trim() || isGenerating) return;

    const userMessageId = Math.random().toString(36).substring(2, 9);
    const assistantMessageId = Math.random().toString(36).substring(2, 9);

    const userMsg: ChatMessage = {
      id: userMessageId,
      role: 'user',
      content: query.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputQuestion('');
    setIsGenerating(true);

    try {
      api.searchDoc(query.trim(), topK).then((searchRes) => {
        if (searchRes.contexts && searchRes.contexts.length > 0) {
          setQueryPoint({
            x: (Math.random() - 0.5) * 0.4,
            y: (Math.random() - 0.5) * 0.4,
          });
        }
      });
    } catch {
      // ignore
    }

    try {
      const res = await api.askRag(query.trim(), topK);

      if (res.error) {
        setMessages((prev) => [
          ...prev,
          {
            id: assistantMessageId,
            role: 'assistant',
            content: `⚠️ Error: ${res.error}`,
            model: res.model || 'Ollama',
            timestamp: new Date(),
          },
        ]);
        setIsGenerating(false);
        return;
      }

      const fullAnswer = res.answer || 'No response generated.';
      let displayedAnswer = '';
      let charIndex = 0;

      const assistantMsg: ChatMessage = {
        id: assistantMessageId,
        role: 'assistant',
        content: '',
        model: res.model || systemStatus?.genModel || 'llama3.2',
        contexts: res.contexts || [],
        timestamp: new Date(),
        isStreaming: true,
      };

      setMessages((prev) => [...prev, assistantMsg]);

      const timer = setInterval(() => {
        charIndex += 4;
        displayedAnswer = fullAnswer.slice(0, charIndex);

        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMessageId
              ? {
                  ...msg,
                  content: displayedAnswer,
                  isStreaming: charIndex < fullAnswer.length,
                }
              : msg
          )
        );

        if (charIndex >= fullAnswer.length) {
          clearInterval(timer);
          setIsGenerating(false);
        }
      }, 16);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: assistantMessageId,
          role: 'assistant',
          content: `⚠️ Error: ${err.message || 'Server connection failed.'}`,
          timestamp: new Date(),
        },
      ]);
      setIsGenerating(false);
    }
  };

  const toggleContext = (msgId: string, idx: number) => {
    const key = `${msgId}-${idx}`;
    setExpandedContexts((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="flex flex-col h-[calc(100vh-12rem)] min-h-[560px] bg-dark-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
      {/* Studio Header */}
      <div className="p-4 border-b border-slate-800 bg-dark-950/60 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-gradient-to-tr from-brand-cyan to-indigo-600 text-dark-950 shadow-glow-cyan/50">
            <Bot className="w-5 h-5 stroke-[2.5]" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white tracking-wide flex items-center gap-2">
              RAG AI Studio
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                Vector Retrieval Active
              </span>
            </h3>
            <p className="text-[11px] text-slate-400 font-mono">
              Model: <strong className="text-slate-200">{systemStatus?.genModel || 'llama3.2'}</strong> ·{' '}
              Embedder: <strong className="text-slate-200">{systemStatus?.embedModel || 'nomic-embed-text'}</strong>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
          <span>Context Chunks:</span>
          <select
            value={topK}
            onChange={(e) => setTopK(parseInt(e.target.value))}
            className="bg-dark-900 border border-slate-800 rounded-lg px-2.5 py-1 text-xs text-slate-200 outline-none focus:border-brand-cyan"
          >
            <option value={2}>Top 2 Chunks</option>
            <option value={3}>Top 3 Chunks</option>
            <option value={5}>Top 5 Chunks</option>
          </select>
        </div>
      </div>

      {/* Chat Messages Log */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';

          return (
            <div
              key={msg.id}
              className={`flex gap-3.5 max-w-3xl ${isUser ? 'ml-auto justify-end' : 'mr-auto justify-start'}`}
            >
              {!isUser && (
                <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`p-4 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                  isUser
                    ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-br-none shadow-lg'
                    : 'bg-dark-950 border border-slate-800 text-slate-200 rounded-bl-none shadow-md'
                }`}
              >
                {!isUser && (
                  <div className="flex items-center justify-between text-[10px] font-mono text-cyan-400 mb-2 pb-1.5 border-b border-slate-800/80">
                    <span className="flex items-center gap-1 font-semibold">
                      <Sparkles className="w-3 h-3 text-cyan-400" />
                      {msg.model || 'Local LLM'}
                    </span>
                    <span className="text-slate-500">
                      {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                )}

                <div className="whitespace-pre-wrap font-sans">
                  {msg.content}
                  {msg.isStreaming && <span className="typing-cursor ml-1" />}
                </div>

                {msg.contexts && msg.contexts.length > 0 && (
                  <div className="mt-3.5 pt-3 border-t border-slate-800/80 flex flex-col gap-2">
                    <div className="flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold">
                      <BookOpen className="w-3 h-3 text-emerald-400" />
                      Retrieved Context Sources ({msg.contexts.length}):
                    </div>

                    <div className="flex flex-col gap-1.5">
                      {msg.contexts.map((ctx, cIdx) => {
                        const isExpanded = expandedContexts[`${msg.id}-${cIdx}`];

                        return (
                          <div
                            key={cIdx}
                            className="bg-dark-900 border border-slate-800 rounded-xl p-2 text-xs transition-colors"
                          >
                            <div
                              onClick={() => toggleContext(msg.id, cIdx)}
                              className="flex items-center justify-between cursor-pointer hover:text-white text-slate-300 font-mono text-[11px]"
                            >
                              <span className="flex items-center gap-1.5 truncate">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0" />
                                <strong className="text-white">#{cIdx + 1} {ctx.title}</strong>
                              </span>
                              <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                                <span className="text-[10px] text-emerald-400">
                                  dist: {ctx.distance.toFixed(4)}
                                </span>
                                {isExpanded ? (
                                  <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
                                ) : (
                                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                                )}
                              </div>
                            </div>

                            {isExpanded && (
                              <div className="mt-2 pt-2 border-t border-slate-800 text-[11px] text-slate-400 font-mono leading-relaxed bg-dark-950 p-2.5 rounded-lg">
                                {ctx.text}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {isUser && (
                <div className="w-8 h-8 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          );
        })}

        {isGenerating && (
          <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 p-3 rounded-xl bg-dark-950/60 border border-slate-800 w-fit">
            <Sparkles className="w-4 h-4 animate-spin" />
            Traversing HNSW document vectors & prompting local model…
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Preset suggestions */}
      <div className="px-4 py-2 bg-dark-950/40 border-t border-slate-800/60 flex items-center gap-2 overflow-x-auto">
        <span className="text-[10px] font-mono text-slate-500 flex-shrink-0">Ask:</span>
        {sampleQuestions.map((q, idx) => (
          <button
            key={idx}
            onClick={() => handleAsk(q)}
            disabled={isGenerating}
            className="text-[11px] font-mono text-slate-400 hover:text-cyan-300 bg-dark-900 border border-slate-800 px-2.5 py-1 rounded-lg hover:border-cyan-500/30 whitespace-nowrap transition-colors"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Input Box */}
      <div className="p-4 bg-dark-950/80 border-t border-slate-800 flex items-center gap-3">
        <input
          type="text"
          value={inputQuestion}
          onChange={(e) => setInputQuestion(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleAsk();
          }}
          placeholder="Ask a question about your documents, algorithms, or computer science..."
          disabled={isGenerating}
          className="flex-1 px-4 py-2.5 bg-dark-900 border border-slate-800 focus:border-brand-cyan rounded-xl text-xs sm:text-sm text-white placeholder-slate-500 outline-none transition-colors"
        />

        <Button
          variant="emerald"
          size="md"
          isLoading={isGenerating}
          onClick={() => handleAsk()}
          leftIcon={<Send className="w-4 h-4" />}
        >
          Ask AI
        </Button>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import api from '../../api/client';
import type { BenchmarkResponse, MetricType } from '../../types';
import { textToEmbedding } from '../../utils/embeddings';
import { formatLatency } from '../../utils/formatters';
import { Play, Activity, TrendingUp, BarChart3 } from 'lucide-react';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';

export const BenchmarkSuite: React.FC = () => {
  const [testQuery, setTestQuery] = useState<string>('binary tree algorithms and complexity');
  const [metric, setMetric] = useState<MetricType>('cosine');
  const [topK, setTopK] = useState<number>(5);
  const [benchmarkData, setBenchmarkData] = useState<BenchmarkResponse | null>(null);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [history, setHistory] = useState<
    Array<BenchmarkResponse & { timestamp: Date; query: string }>
  >([]);

  const runBenchmarkTest = async () => {
    setIsRunning(true);
    try {
      const emb = textToEmbedding(testQuery);
      const res = await api.getBenchmark(emb, topK, metric);
      setBenchmarkData(res);
      setHistory((prev) => [
        { ...res, timestamp: new Date(), query: testQuery },
        ...prev.slice(0, 5),
      ]);
    } catch (err) {
      console.error('Benchmark failed:', err);
    } finally {
      setIsRunning(false);
    }
  };

  const maxLatency = benchmarkData
    ? Math.max(
        benchmarkData.bruteforceUs,
        benchmarkData.kdtreeUs,
        benchmarkData.hnswUs,
        1
      )
    : 1;

  const getPercent = (us: number) => Math.max((us / maxLatency) * 100, 3);

  const speedupHnswVsBf =
    benchmarkData && benchmarkData.hnswUs > 0
      ? (benchmarkData.bruteforceUs / benchmarkData.hnswUs).toFixed(1)
      : '1.0';

  return (
    <div className="flex flex-col gap-6">
      {/* Benchmark Control Bar */}
      <div className="bg-dark-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col gap-4">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-white tracking-wide flex items-center gap-2">
              <Activity className="w-5 h-5 text-brand-cyan" />
              Real-Time Algorithm Stress Test
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Compare search latencies under identical dimensional embeddings.
            </p>
          </div>

          <Button
            variant="primary"
            size="md"
            isLoading={isRunning}
            onClick={runBenchmarkTest}
            leftIcon={<Play className="w-4 h-4 fill-current" />}
          >
            Run Benchmark
          </Button>
        </div>

        {/* Input Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-800/80">
          <div>
            <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1 font-semibold">
              Query Test Phrase
            </label>
            <input
              type="text"
              value={testQuery}
              onChange={(e) => setTestQuery(e.target.value)}
              className="w-full px-3 py-2 bg-dark-950 border border-slate-800 rounded-xl text-xs text-white outline-none focus:border-brand-cyan"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1 font-semibold">
              Distance Metric
            </label>
            <select
              value={metric}
              onChange={(e) => setMetric(e.target.value as MetricType)}
              className="w-full px-3 py-2 bg-dark-950 border border-slate-800 rounded-xl text-xs text-slate-200 outline-none focus:border-brand-cyan"
            >
              <option value="cosine">Cosine Similarity</option>
              <option value="euclidean">Euclidean Distance</option>
              <option value="manhattan">Manhattan Distance</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1 font-semibold">
              Top-K: {topK}
            </label>
            <input
              type="range"
              min="1"
              max="10"
              value={topK}
              onChange={(e) => setTopK(parseInt(e.target.value))}
              className="w-full accent-cyan-400 mt-2 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Latency Comparison Bars */}
      {benchmarkData ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main Visualizer (8 cols) */}
          <div className="lg:col-span-8 bg-dark-900 border border-slate-800 rounded-2xl p-6 flex flex-col gap-6">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-white tracking-wide">
                Microsecond Latency Comparison (N = {benchmarkData.itemCount} vectors)
              </h4>
              <Badge variant="cyan" size="sm">
                Live Backend Telemetry
              </Badge>
            </div>

            <div className="flex flex-col gap-5">
              {/* HNSW Bar */}
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="font-bold text-cyan-400 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-cyan-400" />
                    HNSW (Hierarchical Navigable Small World)
                  </span>
                  <span className="text-cyan-400 font-bold">
                    {formatLatency(benchmarkData.hnswUs)}
                  </span>
                </div>
                <div className="w-full h-4 bg-dark-950 rounded-lg overflow-hidden border border-slate-800 p-0.5">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-500 to-indigo-500 rounded-md transition-all duration-700 shadow-glow-cyan"
                    style={{ width: `${getPercent(benchmarkData.hnswUs)}%` }}
                  />
                </div>
              </div>

              {/* KD-Tree Bar */}
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="font-bold text-purple-400 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-purple-400" />
                    KD-Tree (Orthogonal Bounding Hyperplane)
                  </span>
                  <span className="text-purple-400 font-bold">
                    {formatLatency(benchmarkData.kdtreeUs)}
                  </span>
                </div>
                <div className="w-full h-4 bg-dark-950 rounded-lg overflow-hidden border border-slate-800 p-0.5">
                  <div
                    className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 rounded-md transition-all duration-700 shadow-glow-purple"
                    style={{ width: `${getPercent(benchmarkData.kdtreeUs)}%` }}
                  />
                </div>
              </div>

              {/* Brute Force Bar */}
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="font-bold text-rose-400 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-rose-400" />
                    Brute Force (Linear Scan Baseline)
                  </span>
                  <span className="text-rose-400 font-bold">
                    {formatLatency(benchmarkData.bruteforceUs)}
                  </span>
                </div>
                <div className="w-full h-4 bg-dark-950 rounded-lg overflow-hidden border border-slate-800 p-0.5">
                  <div
                    className="h-full bg-gradient-to-r from-rose-500 to-orange-500 rounded-md transition-all duration-700"
                    style={{ width: `${getPercent(benchmarkData.bruteforceUs)}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Insight Callout */}
            <div className="p-4 rounded-xl bg-dark-950 border border-slate-800 flex items-center gap-3 mt-2">
              <TrendingUp className="w-5 h-5 text-emerald-400 flex-shrink-0" />
              <p className="text-xs text-slate-300 leading-relaxed">
                HNSW demonstrates <strong className="text-emerald-400">{speedupHnswVsBf}x</strong>{' '}
                theoretical scaling efficiency over baseline linear scan for this query.
              </p>
            </div>
          </div>

          {/* Test History (4 cols) */}
          <div className="lg:col-span-4 bg-dark-900 border border-slate-800 rounded-2xl p-6 flex flex-col gap-4">
            <h4 className="text-sm font-semibold text-white tracking-wide flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-slate-400" />
              Recent Runs
            </h4>

            <div className="flex flex-col gap-2.5 overflow-y-auto max-h-[280px]">
              {history.map((run, i) => (
                <div
                  key={i}
                  className="p-3 rounded-xl bg-dark-950 border border-slate-800/80 text-xs font-mono flex flex-col gap-1"
                >
                  <div className="text-slate-300 font-semibold truncate">"{run.query}"</div>
                  <div className="flex justify-between text-[11px] text-slate-400">
                    <span>HNSW: <strong className="text-cyan-400">{formatLatency(run.hnswUs)}</strong></span>
                    <span>BF: <strong className="text-rose-400">{formatLatency(run.bruteforceUs)}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="p-12 text-center bg-dark-900/40 border border-dashed border-slate-800 rounded-2xl text-slate-500 text-xs">
          Click "Run Benchmark" above to measure microsecond latency across all 3 search algorithms.
        </div>
      )}
    </div>
  );
};

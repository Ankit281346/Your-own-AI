import React, { useEffect, useState } from 'react';
import api from '../../api/client';
import type { HnswGraphInfo, HnswNode } from '../../types';
import { getCategoryStyle } from '../../utils/formatters';
import { Network, Layers, GitBranch, Share2, RefreshCw } from 'lucide-react';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';

export const HnswLayerInspector: React.FC = () => {
  const [graphInfo, setGraphInfo] = useState<HnswGraphInfo | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedLayer, setSelectedLayer] = useState<number>(0);
  const [selectedNode, setSelectedNode] = useState<HnswNode | null>(null);

  const fetchHnswData = async () => {
    setIsLoading(true);
    try {
      const data = await api.getHnswInfo();
      setGraphInfo(data);
      if (data.nodes.length > 0 && !selectedNode) {
        setSelectedNode(data.nodes[0]);
      }
    } catch (err) {
      console.error('Failed to load HNSW info:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHnswData();
  }, []);

  if (isLoading || !graphInfo) {
    return (
      <div className="p-12 text-center text-slate-500 font-mono text-xs flex items-center justify-center gap-2">
        <RefreshCw className="w-4 h-4 animate-spin text-brand-cyan" />
        Traversing HNSW layers…
      </div>
    );
  }

  const maxNodesInLayer = Math.max(...(graphInfo.nodesPerLayer || [1]), 1);
  const layerEdges = graphInfo.edges.filter((e) => e.lyr === selectedLayer);
  const layerNodes = graphInfo.nodes.filter((n) => n.maxLyr >= selectedLayer);

  return (
    <div className="flex flex-col gap-6">
      {/* Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-dark-900 border border-slate-800 flex items-center gap-3.5">
          <div className="p-2.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-mono text-slate-400">Total Layers</div>
            <div className="text-xl font-bold font-mono text-white mt-0.5">
              {graphInfo.topLayer + 1}{' '}
              <span className="text-xs text-slate-500 font-normal">
                (L0 to L{graphInfo.topLayer})
              </span>
            </div>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-dark-900 border border-slate-800 flex items-center gap-3.5">
          <div className="p-2.5 rounded-lg bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <Network className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-mono text-slate-400">Indexed Nodes</div>
            <div className="text-xl font-bold font-mono text-white mt-0.5">
              {graphInfo.nodeCount}
            </div>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-dark-900 border border-slate-800 flex items-center gap-3.5">
          <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Share2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-mono text-slate-400">Layer {selectedLayer} Edges</div>
            <div className="text-xl font-bold font-mono text-white mt-0.5">
              {graphInfo.edgesPerLayer[selectedLayer] || 0}
            </div>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-dark-900 border border-slate-800 flex items-center gap-3.5">
          <div className="p-2.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <GitBranch className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-mono text-slate-400">Avg Degree (L0)</div>
            <div className="text-xl font-bold font-mono text-white mt-0.5">
              {graphInfo.nodeCount > 0
                ? ((graphInfo.edgesPerLayer[0] * 2) / graphInfo.nodeCount).toFixed(1)
                : 0}
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Layer Hierarchy Breakdown & Node Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Layer Distribution (5 cols) */}
        <div className="lg:col-span-5 bg-dark-900 border border-slate-800 rounded-2xl p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white tracking-wide">
              Layer Hierarchy Breakdown
            </h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={fetchHnswData}
              leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
            >
              Refresh
            </Button>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            HNSW constructs hierarchical graph layers where upper layers act as express expressways
            for rapid routing, dropping down to denser lower layers for precision nearest-neighbor
            search.
          </p>

          <div className="flex flex-col gap-3 mt-2">
            {graphInfo.nodesPerLayer.map((count, layerIdx) => {
              const edgeCount = graphInfo.edgesPerLayer[layerIdx] || 0;
              const percent = Math.max((count / maxNodesInLayer) * 100, 4);
              const isSelected = selectedLayer === layerIdx;

              return (
                <div
                  key={layerIdx}
                  onClick={() => setSelectedLayer(layerIdx)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-dark-800 border-brand-cyan shadow-glow-cyan/20'
                      : 'bg-dark-950/80 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-mono mb-2">
                    <span className="font-bold text-white flex items-center gap-1.5">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          layerIdx === graphInfo.topLayer ? 'bg-amber-400' : 'bg-cyan-400'
                        }`}
                      />
                      Layer {layerIdx}{' '}
                      {layerIdx === graphInfo.topLayer && (
                        <span className="text-[10px] text-amber-400 font-normal">(Entry Point)</span>
                      )}
                    </span>
                    <span className="text-slate-400">
                      <strong className="text-white">{count}</strong> nodes ·{' '}
                      <strong className="text-white">{edgeCount}</strong> edges
                    </span>
                  </div>

                  <div className="w-full h-2 bg-dark-900 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-500 to-indigo-500 rounded-full transition-all duration-500"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Layer Nodes & Node Graph Details (7 cols) */}
        <div className="lg:col-span-7 bg-dark-900 border border-slate-800 rounded-2xl p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white tracking-wide">
                Layer {selectedLayer} Nodes & Connections
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                {layerNodes.length} nodes active in Layer {selectedLayer}
              </p>
            </div>
            <Badge variant="cyan" size="sm">
              Layer {selectedLayer}
            </Badge>
          </div>

          {/* Node Grid Selector */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-[300px] overflow-y-auto pr-1">
            {layerNodes.map((node) => {
              const catStyle = getCategoryStyle(node.category);
              const isNodeSelected = selectedNode?.id === node.id;

              return (
                <button
                  key={node.id}
                  onClick={() => setSelectedNode(node)}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    isNodeSelected
                      ? 'bg-dark-800 border-brand-cyan shadow-glow-cyan/20'
                      : 'bg-dark-950/80 border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span
                      className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded font-bold"
                      style={{
                        backgroundColor: `${catStyle.hex}18`,
                        color: catStyle.hex,
                      }}
                    >
                      {node.category}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500">#{node.id}</span>
                  </div>
                  <div className="text-xs font-medium text-slate-200 truncate">{node.metadata}</div>
                  <div className="text-[10px] font-mono text-slate-500 mt-1">
                    Max Layer: <strong className="text-slate-300">L{node.maxLyr}</strong>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Node Inspector Details */}
          {selectedNode && (
            <div className="p-4 rounded-xl bg-dark-950 border border-slate-800 flex flex-col gap-3 mt-auto">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-white font-mono">
                    Node #{selectedNode.id}
                  </span>
                  <span
                    className="text-[10px] font-mono uppercase px-2 py-0.5 rounded font-bold"
                    style={{
                      backgroundColor: `${getCategoryStyle(selectedNode.category).hex}22`,
                      color: getCategoryStyle(selectedNode.category).hex,
                    }}
                  >
                    {selectedNode.category}
                  </span>
                </div>
                <span className="text-xs font-mono text-slate-400">
                  Participates up to <strong>Layer {selectedNode.maxLyr}</strong>
                </span>
              </div>

              <div className="text-xs text-slate-300 font-medium">{selectedNode.metadata}</div>

              {/* Node Connections in this layer */}
              <div className="pt-2 border-t border-slate-800/80">
                <div className="text-[10px] font-mono uppercase text-slate-500 mb-1.5">
                  Connections in Layer {selectedLayer}:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {layerEdges
                    .filter((e) => e.src === selectedNode.id || e.dst === selectedNode.id)
                    .map((e, idx) => {
                      const neighborId = e.src === selectedNode.id ? e.dst : e.src;
                      const neighbor = graphInfo.nodes.find((n) => n.id === neighborId);

                      return (
                        <span
                          key={idx}
                          className="text-[10px] font-mono px-2 py-1 rounded bg-dark-900 border border-slate-800 text-slate-300 flex items-center gap-1"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                          #{neighborId}: {neighbor?.metadata.slice(0, 18)}…
                        </span>
                      );
                    })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

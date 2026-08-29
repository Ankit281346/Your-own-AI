export type AlgorithmType = 'hnsw' | 'kdtree' | 'bruteforce';
export type MetricType = 'cosine' | 'euclidean' | 'manhattan';
export type CategoryType = 'cs' | 'math' | 'food' | 'sports' | 'doc' | string;

export interface VectorItem {
  id: number;
  metadata: string;
  category: CategoryType;
  embedding: number[];
}

export interface SearchHit {
  id: number;
  metadata: string;
  category: CategoryType;
  distance: number;
  embedding: number[];
}

export interface SearchResponse {
  results: SearchHit[];
  latencyUs: number;
  algo: AlgorithmType;
  metric: MetricType;
}

export interface BenchmarkResponse {
  bruteforceUs: number;
  kdtreeUs: number;
  hnswUs: number;
  itemCount: number;
}

export interface HnswNode {
  id: number;
  metadata: string;
  category: CategoryType;
  maxLyr: number;
}

export interface HnswEdge {
  src: number;
  dst: number;
  lyr: number;
}

export interface HnswGraphInfo {
  topLayer: number;
  nodeCount: number;
  nodesPerLayer: number[];
  edgesPerLayer: number[];
  nodes: HnswNode[];
  edges: HnswEdge[];
}

export interface DocSummary {
  id: number;
  title: string;
  preview: string;
  words: number;
}

export interface DocInsertResponse {
  ids: number[];
  chunks: number;
  dims: number;
  error?: string;
}

export interface RagContext {
  id: number;
  title: string;
  text: string;
  distance: number;
}

export interface RagSearchResponse {
  contexts: { id: number; title: string; distance: number }[];
  error?: string;
}

export interface RagAskResponse {
  answer: string;
  model: string;
  contexts: RagContext[];
  docCount: number;
  error?: string;
}

export interface SystemStatus {
  ollamaAvailable: boolean;
  embedModel: string;
  genModel: string;
  docCount: number;
  docDims: number;
  demoDims: number;
  demoCount: number;
}

export interface SystemStats {
  count: number;
  dims: number;
  algorithms: AlgorithmType[];
  metrics: MetricType[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  model?: string;
  contexts?: RagContext[];
  timestamp: Date;
  isStreaming?: boolean;
}

export interface PcaPoint {
  x: number;
  y: number;
  item: VectorItem;
}

export interface ToastNotification {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message?: string;
}

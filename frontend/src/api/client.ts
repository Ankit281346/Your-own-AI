import type {
  VectorItem,
  SearchResponse,
  BenchmarkResponse,
  HnswGraphInfo,
  DocSummary,
  DocInsertResponse,
  RagSearchResponse,
  RagAskResponse,
  SystemStatus,
  SystemStats,
  AlgorithmType,
  MetricType,
} from '../types';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080';

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 60000);

    try {
      const res = await fetch(url, {
        ...options,
        headers,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!res.ok) {
        let errorMsg = `HTTP Error ${res.status}: ${res.statusText}`;
        try {
          const errJson = await res.json();
          if (errJson.error) errorMsg = errJson.error;
        } catch {
          // ignore parsing error
        }
        throw new Error(errorMsg);
      }

      return (await res.json()) as T;
    } catch (err: any) {
      clearTimeout(timeoutId);
      if (err.name === 'AbortError') {
        throw new Error('Request timed out after 60 seconds.');
      }
      throw err;
    }
  }

  // 1. Status & Diagnostics
  async getStatus(): Promise<SystemStatus> {
    return this.request<SystemStatus>('/status');
  }

  async getStats(): Promise<SystemStats> {
    return this.request<SystemStats>('/stats');
  }

  // 2. Demo & Custom Vectors
  async getItems(): Promise<VectorItem[]> {
    return this.request<VectorItem[]>('/items');
  }

  async search(
    vector: number[],
    k: number = 5,
    metric: MetricType = 'cosine',
    algo: AlgorithmType = 'hnsw'
  ): Promise<SearchResponse> {
    const vStr = vector.join(',');
    return this.request<SearchResponse>(
      `/search?v=${encodeURIComponent(vStr)}&k=${k}&metric=${metric}&algo=${algo}`
    );
  }

  async insertVector(
    metadata: string,
    category: string,
    embedding: number[]
  ): Promise<{ id: number }> {
    return this.request<{ id: number }>('/insert', {
      method: 'POST',
      body: JSON.stringify({ metadata, category, embedding }),
    });
  }

  async deleteVector(id: number): Promise<{ ok: boolean }> {
    return this.request<{ ok: boolean }>(`/delete/${id}`, {
      method: 'DELETE',
    });
  }

  // 3. Benchmarks & HNSW Graph
  async getBenchmark(
    vector: number[],
    k: number = 5,
    metric: MetricType = 'cosine'
  ): Promise<BenchmarkResponse> {
    const vStr = vector.join(',');
    return this.request<BenchmarkResponse>(
      `/benchmark?v=${encodeURIComponent(vStr)}&k=${k}&metric=${metric}`
    );
  }

  async getHnswInfo(): Promise<HnswGraphInfo> {
    return this.request<HnswGraphInfo>('/hnsw-info');
  }

  // 4. Knowledge Base & Documents
  async getDocList(): Promise<DocSummary[]> {
    return this.request<DocSummary[]>('/doc/list');
  }

  async insertDoc(title: string, text: string): Promise<DocInsertResponse> {
    return this.request<DocInsertResponse>('/doc/insert', {
      method: 'POST',
      body: JSON.stringify({ title, text }),
    });
  }

  async deleteDoc(id: number): Promise<{ ok: boolean }> {
    return this.request<{ ok: boolean }>(`/doc/delete/${id}`, {
      method: 'DELETE',
    });
  }

  // 5. RAG Retrieval & AI Studio
  async searchDoc(question: string, k: number = 3): Promise<RagSearchResponse> {
    return this.request<RagSearchResponse>('/doc/search', {
      method: 'POST',
      body: JSON.stringify({ question, k }),
    });
  }

  async askRag(question: string, k: number = 3): Promise<RagAskResponse> {
    return this.request<RagAskResponse>('/doc/ask', {
      method: 'POST',
      body: JSON.stringify({ question, k }),
    });
  }
}

export const api = new ApiClient();
export default api;

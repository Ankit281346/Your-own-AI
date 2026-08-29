import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type {
  VectorItem,
  SearchHit,
  SystemStatus,
  SystemStats,
  AlgorithmType,
  MetricType,
  PcaPoint,
  ToastNotification,
} from '../types';
import api from '../api/client';
import { calculatePca2D } from '../utils/pca';
import { textToEmbedding } from '../utils/embeddings';

export type NavTab = 'dashboard' | 'vectors' | 'hnsw' | 'benchmark' | 'knowledge' | 'rag' | 'health';

interface AppContextType {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  items: VectorItem[];
  pcaPoints: PcaPoint[];
  systemStatus: SystemStatus | null;
  systemStats: SystemStats | null;
  searchHits: SearchHit[];
  selectedVector: VectorItem | null;
  setSelectedVector: (item: VectorItem | null) => void;
  hoveredVectorId: number | null;
  setHoveredVectorId: (id: number | null) => void;
  queryPoint: { x: number; y: number } | null;
  setQueryPoint: (pt: { x: number; y: number } | null) => void;
  activeAlgo: AlgorithmType;
  setActiveAlgo: (algo: AlgorithmType) => void;
  activeMetric: MetricType;
  setActiveMetric: (metric: MetricType) => void;
  topK: number;
  setTopK: (k: number) => void;
  searchQueryText: string;
  setSearchQueryText: (text: string) => void;
  lastLatencyUs: number | null;
  isSearching: boolean;
  toasts: ToastNotification[];
  addToast: (toast: Omit<ToastNotification, 'id'>) => void;
  removeToast: (id: string) => void;
  refreshItems: () => Promise<void>;
  refreshStatus: () => Promise<void>;
  performSearch: (queryText?: string) => Promise<void>;
  deleteVectorItem: (id: number) => Promise<boolean>;
  isBackendConnected: boolean;
  isLoadingInitial: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [items, setItems] = useState<VectorItem[]>([]);
  const [pcaPoints, setPcaPoints] = useState<PcaPoint[]>([]);
  const [systemStatus, setSystemStatus] = useState<SystemStatus | null>(null);
  const [systemStats, setSystemStats] = useState<SystemStats | null>(null);
  const [searchHits, setSearchHits] = useState<SearchHit[]>([]);
  const [selectedVector, setSelectedVector] = useState<VectorItem | null>(null);
  const [hoveredVectorId, setHoveredVectorId] = useState<number | null>(null);
  const [queryPoint, setQueryPoint] = useState<{ x: number; y: number } | null>(null);
  const [activeAlgo, setActiveAlgo] = useState<AlgorithmType>('hnsw');
  const [activeMetric, setActiveMetric] = useState<MetricType>('cosine');
  const [topK, setTopK] = useState<number>(5);
  const [searchQueryText, setSearchQueryText] = useState<string>('binary tree algorithms');
  const [lastLatencyUs, setLastLatencyUs] = useState<number | null>(null);
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [isBackendConnected, setIsBackendConnected] = useState<boolean>(false);
  const [isLoadingInitial, setIsLoadingInitial] = useState<boolean>(true);
  const [toasts, setToasts] = useState<ToastNotification[]>([]);

  const addToast = useCallback((toast: Omit<ToastNotification, 'id'>) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Update PCA Projection
  const updatePcaPoints = useCallback((vectorItems: VectorItem[]) => {
    if (vectorItems.length === 0) {
      setPcaPoints([]);
      return;
    }
    const embeddings = vectorItems.map((v) => v.embedding);
    const coords = calculatePca2D(embeddings);
    const mapped: PcaPoint[] = vectorItems.map((item, idx) => ({
      x: coords[idx]?.[0] ?? 0,
      y: coords[idx]?.[1] ?? 0,
      item,
    }));
    setPcaPoints(mapped);
  }, []);

  // Refresh Items
  const refreshItems = useCallback(async () => {
    try {
      const data = await api.getItems();
      setItems(data);
      updatePcaPoints(data);
      setIsBackendConnected(true);
    } catch (err: any) {
      setIsBackendConnected(false);
      console.error('Failed to load items:', err);
    }
  }, [updatePcaPoints]);

  // Refresh System Status
  const refreshStatus = useCallback(async () => {
    try {
      const [status, stats] = await Promise.all([api.getStatus(), api.getStats()]);
      setSystemStatus(status);
      setSystemStats(stats);
      setIsBackendConnected(true);
    } catch (err: any) {
      setIsBackendConnected(false);
      console.error('Failed to load status:', err);
    }
  }, []);

  // Initial Boot Load
  useEffect(() => {
    const boot = async () => {
      setIsLoadingInitial(true);
      await Promise.allSettled([refreshStatus(), refreshItems()]);
      setIsLoadingInitial(false);
    };
    boot();

    const interval = setInterval(refreshStatus, 8000);
    return () => clearInterval(interval);
  }, [refreshStatus, refreshItems]);

  // Vector Search Execution
  const performSearch = useCallback(
    async (overrideText?: string) => {
      const textToSearch = overrideText !== undefined ? overrideText : searchQueryText;
      if (!textToSearch.trim()) return;

      setIsSearching(true);
      try {
        const queryEmb = textToEmbedding(textToSearch);

        const response = await api.search(queryEmb, topK, activeMetric, activeAlgo);
        setSearchHits(response.results || []);
        setLastLatencyUs(response.latencyUs);

        if (response.results && response.results.length > 0 && pcaPoints.length > 0) {
          let sx = 0;
          let sy = 0;
          let sw = 0;

          for (let i = 0; i < Math.min(3, response.results.length); i++) {
            const hit = response.results[i];
            const pt = pcaPoints.find((p) => p.item.id === hit.id);
            if (pt) {
              const weight = 1 / (i + 1);
              sx += pt.x * weight;
              sy += pt.y * weight;
              sw += weight;
            }
          }

          if (sw > 0) {
            setQueryPoint({
              x: sx / sw + (Math.random() - 0.5) * 0.02,
              y: sy / sw + (Math.random() - 0.5) * 0.02,
            });
          }
        }
      } catch (err: any) {
        addToast({
          type: 'error',
          title: 'Search Failed',
          message: err.message || 'Cannot reach VectorDB server.',
        });
      } finally {
        setIsSearching(false);
      }
    },
    [searchQueryText, topK, activeMetric, activeAlgo, pcaPoints, addToast]
  );

  // Delete Vector Item
  const deleteVectorItem = useCallback(
    async (id: number): Promise<boolean> => {
      try {
        const res = await api.deleteVector(id);
        if (res.ok) {
          addToast({
            type: 'success',
            title: 'Vector Deleted',
            message: `Vector #${id} removed and HNSW index reconstructed.`,
          });
          setSearchHits((prev) => prev.filter((h) => h.id !== id));
          if (selectedVector?.id === id) setSelectedVector(null);
          await refreshItems();
          await refreshStatus();
          return true;
        }
        return false;
      } catch (err: any) {
        addToast({
          type: 'error',
          title: 'Deletion Failed',
          message: err.message,
        });
        return false;
      }
    },
    [selectedVector, addToast, refreshItems, refreshStatus]
  );

  return (
    <AppContext.Provider
      value={{
        activeTab,
        setActiveTab,
        items,
        pcaPoints,
        systemStatus,
        systemStats,
        searchHits,
        selectedVector,
        setSelectedVector,
        hoveredVectorId,
        setHoveredVectorId,
        queryPoint,
        setQueryPoint,
        activeAlgo,
        setActiveAlgo,
        activeMetric,
        setActiveMetric,
        topK,
        setTopK,
        searchQueryText,
        setSearchQueryText,
        lastLatencyUs,
        isSearching,
        toasts,
        addToast,
        removeToast,
        refreshItems,
        refreshStatus,
        performSearch,
        deleteVectorItem,
        isBackendConnected,
        isLoadingInitial,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

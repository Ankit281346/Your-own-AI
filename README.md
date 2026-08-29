# VectorDB Studio — High-Performance Vector Database & RAG Engine

A modern, production-grade web application and high-performance C++ Vector Database engine featuring **Hierarchical Navigable Small World (HNSW)** indexing, **KD-Tree** space partitioning, **2D Principal Component Analysis (PCA)** semantic mapping, and an end-to-end **Retrieval-Augmented Generation (RAG)** pipeline powered by local neural models via Ollama.

---

## 🚀 Key Features

- **Multi-Index Nearest Neighbor Retrieval**:
  - **HNSW Graph**: Logarithmic search traversal with configurable multi-layer hierarchy ($M=16$, $efBuild=200$).
  - **KD-Tree**: Hierarchical orthogonal hyperplane partitioning for medium dimensional spaces.
  - **Brute Force Baseline**: Exact linear scan for ground-truth distance evaluation.
  - **Distance Metrics**: Cosine Similarity, Euclidean Distance (L2), Manhattan Distance (L1).

- **2D PCA Semantic Projection Space**:
  - Real-time 60fps HTML5 canvas rendering dimensional projections using power iteration PCA.
  - Interactive hover collision detection with category radial glow halos and tooltips.
  - Nearest-neighbor dashed ray traces from the query star to top-$K$ matches.
  - 16-dimensional coordinate sparkline visualizers for every vector item.

- **HNSW Graph Architecture Inspector**:
  - Multi-layer hierarchy inspector displaying node and edge distributions across layers (L0 to L{topLayer}).
  - Interactive node selector displaying neighbor connection paths in the active layer.

- **Real-Time Benchmark Suite**:
  - Side-by-side microsecond latency benchmarking across HNSW, KD-Tree, and Brute Force.
  - Speedup multiplier indicators and historical run tracking.

- **Neural Knowledge Base & Document Management**:
  - Automatic sliding-window text chunking (250 words per chunk, 30 words overlap).
  - High-dimensional neural vector embeddings generated via Ollama (`nomic-embed-text`, 768D+).

- **RAG AI Studio**:
  - Conversational question answering using local LLM (`llama3.2`).
  - Real-time typewriter response streaming.
  - Expandable source citation chips showing similarity distances and complete source texts.

- **Engine Diagnostics & Telemetry**:
  - Live health monitoring of C++ engine daemon and local Ollama model server.

---

## 🛠️ Architecture

```
├── VectorDB/                     # C++ High-Performance Engine
│   ├── main.cpp                  # Multi-index vector engine, RAG pipeline, REST API
│   ├── httplib.h                 # Lightweight header-only HTTP/HTTPS server
│   └── index.html                # Legacy baseline view
│
├── frontend/                     # Modern React + TypeScript + Tailwind CSS UI
│   ├── src/
│   │   ├── api/                  # Type-safe API client for all 13 backend endpoints
│   │   ├── context/              # Global state, live telemetry, and reactive PCA sync
│   │   ├── components/           # Reusable UI primitives, canvas visualizers, charts, modals
│   │   ├── pages/                # Semantic Space, Explorer, HNSW, Benchmark, RAG Studio
│   │   ├── utils/                # Power iteration PCA, 16D semantic encoder, formatters
│   │   └── types/                # Strict TypeScript interfaces
│   ├── package.json
│   └── vite.config.ts
└── README.md
```

---

## 🏁 Getting Started

### 1. Prerequisites
- **C++ Compiler**: GCC/G++ or Clang supporting C++17.
- **Node.js**: v18+ (tested on Node v24).
- **Ollama** (Optional, for neural RAG features): [https://ollama.com](https://ollama.com)
  ```bash
  ollama pull nomic-embed-text
  ollama pull llama3.2
  ollama serve
  ```

### 2. Run the C++ Vector Engine
```bash
cd VectorDB
g++ -O3 main.cpp -o db -lpthread -lws2_32
./db
# Backend will start on http://localhost:8080
```

### 3. Run the Frontend
```bash
cd frontend
npm install
npm run dev
# Frontend will start on http://localhost:3000
```

---

## 📜 License
MIT License

const KEYWORDS: Record<string, string[]> = {
  cs: [
    'algorithm', 'data', 'tree', 'graph', 'array', 'linked', 'hash', 'stack',
    'queue', 'sort', 'binary', 'dynamic', 'programming', 'recursion',
    'complexity', 'pointer', 'node', 'search', 'insert', 'bfs', 'dfs',
    'heap', 'trie', 'compiler', 'database', 'cpu', 'memory', 'concurrency',
    'thread', 'cache', 'network', 'distributed', 'system', 'index', 'hnsw',
    'vector', 'embedding', 'knn', 'query'
  ],
  math: [
    'calculus', 'matrix', 'probability', 'theorem', 'integral', 'derivative',
    'linear', 'algebra', 'equation', 'function', 'prime', 'modular',
    'combinatorics', 'permutation', 'eigenvalue', 'eigenvector', 'statistics',
    'proof', 'geometry', 'arithmetic', 'dimension', 'space', 'distribution',
    'bayes', 'random', 'variance', 'tensor'
  ],
  food: [
    'food', 'pizza', 'sushi', 'ramen', 'pasta', 'recipe', 'cook', 'eat',
    'restaurant', 'dish', 'ingredient', 'flavor', 'spice', 'noodle', 'bread',
    'croissant', 'taco', 'fish', 'rice', 'soup', 'cheese', 'tomato', 'baking',
    'delicious', 'curry', 'meat', 'dessert', 'coffee', 'wine', 'snack'
  ],
  sports: [
    'sport', 'basketball', 'football', 'tennis', 'chess', 'swim', 'game',
    'play', 'score', 'team', 'athlete', 'competition', 'match', 'tournament',
    'olympic', 'dribble', 'tackle', 'serve', 'goal', 'court', 'field',
    'champion', 'tactics', 'strategy', 'defense', 'offense', 'fitness'
  ],
};

/**
 * Converts a text phrase into a 16-dimensional continuous embedding vector
 * distributed across semantic sub-dimensions.
 */
export function textToEmbedding(text: string): number[] {
  const t = text.toLowerCase();
  const words = t.split(/[\s,.-]+/);
  const scores = { cs: 0, math: 0, food: 0, sports: 0 };

  for (const w of words) {
    if (!w) continue;
    for (const [cat, kwList] of Object.entries(KEYWORDS) as [keyof typeof scores, string[]][]) {
      for (const kw of kwList) {
        if (w === kw) {
          scores[cat] += 0.45;
          break;
        } else if (w.includes(kw) || kw.includes(w)) {
          scores[cat] += 0.25;
          break;
        }
      }
    }
  }

  const maxScore = Math.max(...Object.values(scores), 0.01);
  const normalize = (v: number) => Math.min((v / maxScore) * 0.88, 0.94);
  const jitter = () => (Math.random() - 0.5) * 0.03;

  const emb = new Array(16).fill(0.08);

  const fillGroup = (startIndex: number, score: number) => {
    if (score < 0.01) return;
    const base = normalize(score);
    emb[startIndex] = Math.max(0.05, base + jitter());
    emb[startIndex + 1] = Math.max(0.05, base + jitter());
    emb[startIndex + 2] = Math.max(0.05, base * 0.92 + jitter());
    emb[startIndex + 3] = Math.max(0.05, base * 0.87 + jitter());
  };

  fillGroup(0, scores.cs);
  fillGroup(4, scores.math);
  fillGroup(8, scores.food);
  fillGroup(12, scores.sports);

  return emb.map((v) => Number(v.toFixed(4)));
}

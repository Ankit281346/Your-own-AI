export interface Bounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

/**
 * Computes 2D Principal Component Analysis coordinates from an array of high-dimensional vectors
 * using power iteration.
 */
export function calculatePca2D(embeddings: number[][]): [number, number][] {
  const n = embeddings.length;
  if (n === 0) return [];
  const d = embeddings[0].length;
  if (n < 2) return embeddings.map(() => [0, 0]);

  // Compute mean vector
  const mean = new Array(d).fill(0);
  for (const e of embeddings) {
    for (let i = 0; i < d; i++) {
      mean[i] += e[i] / n;
    }
  }

  // Mean-center the data matrix X
  const X = embeddings.map((e) => e.map((v, i) => v - mean[i]));

  // Power iteration helper for finding dominant eigenvector
  function powerIteration(data: number[][], exclude: number[] | null): number[] {
    let v = new Array(d).fill(0).map(() => Math.random() - 0.5);

    if (exclude) {
      const dot = v.reduce((sum, vi, i) => sum + vi * exclude[i], 0);
      v = v.map((vi, i) => vi - dot * exclude[i]);
    }

    let norm = Math.sqrt(v.reduce((sum, vi) => sum + vi * vi, 0));
    v = v.map((vi) => vi / (norm || 1));

    for (let iter = 0; iter < 200; iter++) {
      const Xv = data.map((xi) => xi.reduce((sum, xij, j) => sum + xij * v[j], 0));
      const nv = new Array(d).fill(0);
      for (let k = 0; k < n; k++) {
        for (let j = 0; j < d; j++) {
          nv[j] += data[k][j] * Xv[k];
        }
      }

      if (exclude) {
        const dot = nv.reduce((sum, vi, i) => sum + vi * exclude[i], 0);
        for (let i = 0; i < d; i++) nv[i] -= dot * exclude[i];
      }

      norm = Math.sqrt(nv.reduce((sum, vi) => sum + vi * vi, 0));
      if (norm < 1e-10) break;

      const prev = v.slice();
      v = nv.map((vi) => vi / norm);

      const diff = v.reduce((sum, vi, i) => sum + Math.pow(vi - prev[i], 2), 0);
      if (diff < 1e-12) break;
    }
    return v;
  }

  const pc1 = powerIteration(X, null);
  const pc2 = powerIteration(X, pc1);

  return X.map((x) => [
    x.reduce((sum, v, i) => sum + v * pc1[i], 0),
    x.reduce((sum, v, i) => sum + v * pc2[i], 0),
  ]);
}

/**
 * Computes bounding box with padding for projected 2D coordinates.
 */
export function getPcaBounds(points: { x: number; y: number }[]): Bounds {
  if (points.length === 0) {
    return { minX: -1, maxX: 1, minY: -1, maxY: 1 };
  }

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  for (const p of points) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }

  const padX = (maxX - minX) * 0.2 || 0.2;
  const padY = (maxY - minY) * 0.2 || 0.2;

  return {
    minX: minX - padX,
    maxX: maxX + padX,
    minY: minY - padY,
    maxY: maxY + padY,
  };
}

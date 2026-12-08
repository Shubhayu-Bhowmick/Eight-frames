// Small helpers shared by the widgets. Everything is deterministic so a
// widget looks the same every time it loads.

export function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Normal-ish noise from a seeded source (sum of uniforms).
export function noise(rand: () => number, scale: number) {
  return (rand() + rand() + rand() - 1.5) * scale;
}

export const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

export const round = (n: number, digits = 2) => {
  const f = 10 ** digits;
  return Math.round(n * f) / f;
};

// Least-squares polynomial fit: returns coefficients c0..cd for c0 + c1 x + ...
export function polyfit(xs: number[], ys: number[], degree: number): number[] {
  const n = degree + 1;
  const A = Array.from({ length: n }, () => new Array(n + 1).fill(0));
  for (let i = 0; i < xs.length; i++) {
    const pows = Array.from({ length: 2 * n }, (_, k) => xs[i] ** k);
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) A[r][c] += pows[r + c];
      A[r][n] += pows[r] * ys[i];
    }
  }
  // Gaussian elimination with partial pivoting.
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let r = col + 1; r < n; r++) if (Math.abs(A[r][col]) > Math.abs(A[pivot][col])) pivot = r;
    [A[col], A[pivot]] = [A[pivot], A[col]];
    const p = A[col][col] || 1e-12;
    for (let c = col; c <= n; c++) A[col][c] /= p;
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const f = A[r][col];
      for (let c = col; c <= n; c++) A[r][c] -= f * A[col][c];
    }
  }
  return A.map((row) => row[n]);
}

export const polyval = (c: number[], x: number) => c.reduce((acc, ci, k) => acc + ci * x ** k, 0);

// The five house-style points used across topics 1.3 to 1.5: y is about 2x.
export const bowlData = { xs: [1, 2, 3, 4, 5], ys: [2.1, 3.9, 6.2, 7.8, 10.1] };

export const lossAt = (w: number) => mean(bowlData.xs.map((x, i) => (w * x - bowlData.ys[i]) ** 2));
export const gradAt = (w: number) => mean(bowlData.xs.map((x, i) => 2 * x * (w * x - bowlData.ys[i])));

// Best w for y = w x (least squares): sum(xy) / sum(x²).
export const bestW =
  bowlData.xs.reduce((a, x, i) => a + x * bowlData.ys[i], 0) / bowlData.xs.reduce((a, x) => a + x * x, 0);

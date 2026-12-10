// Reliability statistics for repeated live runs.
//
// pass@k: probability that at least one of k attempts succeeds (unbiased estimator).
// pass^k: probability that all k attempts succeed (unbiased estimator, as in tau-bench).
// Both are estimated per task from n runs with c successes, then averaged over tasks.
// Uncertainty is a percentile bootstrap that resamples tasks (task-clustered),
// because repeated runs of one task are not independent coverage of many tasks.

export function choose(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let r = 1;
  for (let i = 1; i <= k; i += 1) r = (r * (n - k + i)) / i;
  return r;
}

export function passAtK(n: number, c: number, k: number): number {
  if (k > n) return NaN;
  return 1 - choose(n - c, k) / choose(n, k);
}

export function passHatK(n: number, c: number, k: number): number {
  if (k > n) return NaN;
  return choose(c, k) / choose(n, k);
}

/** Deterministic PRNG so reported intervals are reproducible. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function bootstrapMeanCI(values: number[], resamples = 2000, alpha = 0.05, seed = 7): { mean: number; low: number; high: number } {
  if (values.length === 0) return { mean: NaN, low: NaN, high: NaN };
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const rand = mulberry32(seed);
  const means: number[] = [];
  for (let r = 0; r < resamples; r += 1) {
    let sum = 0;
    for (let i = 0; i < values.length; i += 1) sum += values[Math.floor(rand() * values.length)];
    means.push(sum / values.length);
  }
  means.sort((a, b) => a - b);
  return { mean, low: means[Math.floor((alpha / 2) * resamples)], high: means[Math.ceil((1 - alpha / 2) * resamples) - 1] };
}

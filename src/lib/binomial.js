/**
 * Returns log(n choose k), avoiding large intermediate factorial values.
 * Inputs are expected to be integers with 0 <= k <= n.
 */
export function logChoose(n, k) {
  if (!Number.isInteger(n) || !Number.isInteger(k) || n < 0 || k < 0 || k > n) {
    return Number.NEGATIVE_INFINITY;
  }
  const r = Math.min(k, n - k);
  let result = 0;
  for (let i = 1; i <= r; i += 1) {
    result += Math.log(n - r + i) - Math.log(i);
  }
  return result;
}

/** Probability mass function for X ~ Binomial(n, p), returned for k = 0..n. */
export function binomialDistribution(n, p) {
  if (!Number.isInteger(n) || n < 1 || n > 200) {
    throw new RangeError('Transmission attempts must be an integer from 1 to 200.');
  }
  if (typeof p !== 'number' || !Number.isFinite(p) || p < 0 || p > 1) {
    throw new RangeError('Success probability must be between 0 and 1.');
  }

  if (p === 0) return Array.from({ length: n + 1 }, (_, k) => ({ k, probability: k === 0 ? 1 : 0 }));
  if (p === 1) return Array.from({ length: n + 1 }, (_, k) => ({ k, probability: k === n ? 1 : 0 }));

  const values = Array.from({ length: n + 1 }, (_, k) => {
    const logProbability = logChoose(n, k) + k * Math.log(p) + (n - k) * Math.log1p(-p);
    return { k, probability: Math.exp(logProbability) };
  });

  // Normalize to absorb small floating-point rounding differences.
  const total = values.reduce((sum, item) => sum + item.probability, 0);
  return values.map((item) => ({ ...item, probability: item.probability / total }));
}

/** Sum P(X = k) for k >= minimumSuccesses. */
export function probabilityAtLeast(distribution, minimumSuccesses) {
  if (!Array.isArray(distribution) || !Number.isInteger(minimumSuccesses)) {
    throw new TypeError('A distribution and an integer threshold are required.');
  }
  return distribution.reduce(
    (sum, item) => sum + (item.k >= minimumSuccesses ? item.probability : 0),
    0,
  );
}

export function getBinomialMetrics(n, p) {
  return {
    expectedSuccesses: n * p,
    expectedFailures: n * (1 - p),
    variance: n * p * (1 - p),
    standardDeviation: Math.sqrt(n * p * (1 - p)),
  };
}

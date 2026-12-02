import { binomialDistribution, getBinomialMetrics, probabilityAtLeast } from './binomial.js';

export const DEFAULT_SENSITIVITY_RATES = [0.7, 0.75, 0.8, 0.85, 0.9, 0.95, 0.99];

/**
 * Evaluates system reliability across a range of packet success probabilities
 * while keeping attempts and minimum required successes fixed.
 */
export function computeSensitivitySeries(attempts, minimumSuccesses, rates = DEFAULT_SENSITIVITY_RATES) {
  return rates.map((p) => {
    const dist = binomialDistribution(attempts, p);
    const reliability = probabilityAtLeast(dist, minimumSuccesses);
    const metrics = getBinomialMetrics(attempts, p);
    return {
      probabilityPercent: Math.round(p * 100),
      p,
      reliability,
      expectedSuccesses: metrics.expectedSuccesses,
      expectedFailures: metrics.expectedFailures,
    };
  });
}

/**
 * Runs a single Monte Carlo experiment and records convergence checkpoints
 * as the number of simulation runs increases.
 */
export function runConvergenceExperiment({
  attempts,
  successProbability,
  minimumSuccesses,
  checkpoints = [100, 250, 500, 1000, 2500, 5000, 10000],
}) {
  const maxRuns = Math.max(...checkpoints);
  const sorted = [...checkpoints].sort((a, b) => a - b);
  let checkpointIdx = 0;
  let targetMetCount = 0;
  const series = [];

  for (let run = 1; run <= maxRuns; run += 1) {
    let successes = 0;
    for (let i = 0; i < attempts; i += 1) {
      if (Math.random() < successProbability) {
        successes += 1;
      }
    }
    if (successes >= minimumSuccesses) {
      targetMetCount += 1;
    }

    if (run === sorted[checkpointIdx]) {
      series.push({
        runs: run,
        simulatedReliability: targetMetCount / run,
      });
      checkpointIdx += 1;
    }
  }

  return series;
}

import test from 'node:test';
import assert from 'node:assert/strict';
import { binomialDistribution, getBinomialMetrics, probabilityAtLeast } from '../src/lib/binomial.js';

test('binomial distribution probabilities sum to one', () => {
  const distribution = binomialDistribution(10, 0.9);
  const total = distribution.reduce((sum, item) => sum + item.probability, 0);
  assert.ok(Math.abs(total - 1) < 1e-12);
});

test('binomial distribution handles certainty and impossibility', () => {
  const impossible = binomialDistribution(4, 0);
  const certain = binomialDistribution(4, 1);
  assert.deepEqual(impossible.map((item) => item.probability), [1, 0, 0, 0, 0]);
  assert.deepEqual(certain.map((item) => item.probability), [0, 0, 0, 0, 1]);
});

test('P(X >= 8) for n=10 and p=0.9 is approximately 0.9298', () => {
  const distribution = binomialDistribution(10, 0.9);
  const reliability = probabilityAtLeast(distribution, 8);
  assert.ok(Math.abs(reliability - 0.9298091737) < 1e-8);
});

test('expected value, variance and standard deviation are calculated correctly', () => {
  const metrics = getBinomialMetrics(10, 0.9);
  assert.equal(metrics.expectedSuccesses, 9);
  assert.ok(Math.abs(metrics.expectedFailures - 1) < 1e-12);
  assert.ok(Math.abs(metrics.variance - 0.9) < 1e-12);
  assert.ok(Math.abs(metrics.standardDeviation - Math.sqrt(0.9)) < 1e-12);
});

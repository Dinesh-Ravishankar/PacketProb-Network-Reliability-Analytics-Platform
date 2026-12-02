/**
 * Monte Carlo experiment: repeat a batch of n independent packet attempts.
 * The output estimates the binomial distribution from simulated batches.
 */
export function runMonteCarlo({ attempts, successProbability, minimumSuccesses, runs }) {
  if (!Number.isInteger(attempts) || attempts < 1 || attempts > 200) {
    throw new RangeError('Attempts must be an integer from 1 to 200.');
  }
  if (!Number.isFinite(successProbability) || successProbability < 0 || successProbability > 1) {
    throw new RangeError('Success probability must be between 0 and 1.');
  }
  if (!Number.isInteger(minimumSuccesses) || minimumSuccesses < 0 || minimumSuccesses > attempts) {
    throw new RangeError('The success threshold must be between 0 and the number of attempts.');
  }
  if (!Number.isInteger(runs) || runs < 100 || runs > 10000) {
    throw new RangeError('Simulation runs must be an integer from 100 to 10,000.');
  }

  const counts = Array(attempts + 1).fill(0);
  let batchesMeetingThreshold = 0;

  for (let run = 0; run < runs; run += 1) {
    let successes = 0;
    for (let packet = 0; packet < attempts; packet += 1) {
      if (Math.random() < successProbability) successes += 1;
    }
    counts[successes] += 1;
    if (successes >= minimumSuccesses) batchesMeetingThreshold += 1;
  }

  return {
    distribution: counts.map((count, k) => ({ k, probability: count / runs })),
    reliabilityEstimate: batchesMeetingThreshold / runs,
    runs,
  };
}

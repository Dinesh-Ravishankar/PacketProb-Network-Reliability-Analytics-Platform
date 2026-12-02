import React from 'react';
import { CheckCircle2 } from 'lucide-react';

const assumptions = [
  {
    title: 'Fixed number of attempts (n)',
    detail: 'The transmission batch size n is fixed in advance before observing outcomes.',
  },
  {
    title: 'Independent trials',
    detail: 'The success or failure of one packet does not alter the probability of any other packet.',
  },
  {
    title: 'Constant success probability (p)',
    detail: 'Every packet attempt shares the same individual success probability p.',
  },
  {
    title: 'Binary outcomes',
    detail: 'Each transmission attempt results in exactly one of two states: success or failure.',
  },
];

export default function ModelAssumptions({ attempts, successProbability, minimumSuccesses }) {
  const isConsistent =
    Number.isInteger(attempts) &&
    attempts >= 1 &&
    successProbability >= 0 &&
    successProbability <= 1 &&
    minimumSuccesses >= 0 &&
    minimumSuccesses <= attempts;

  return (
    <section className="panel table-panel" style={{ paddingBottom: 16 }}>
      <div className="table-heading">
        <div>
          <h3>Model assumptions &amp; validation</h3>
          <p>Mathematical conditions required for the Binomial Distribution B(n, p).</p>
        </div>
        <span className={`target-pill ${isConsistent ? 'pass' : 'fail'}`}>
          {isConsistent ? 'Parameters valid' : 'Check inputs'}
        </span>
      </div>

      <div className="assumptions-grid">
        {assumptions.map((item) => (
          <div className="assumption-card" key={item.title}>
            <div className="assumption-title">
              <CheckCircle2 size={16} strokeWidth={1.5} />
              <span>{item.title}</span>
            </div>
            <p>{item.detail}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

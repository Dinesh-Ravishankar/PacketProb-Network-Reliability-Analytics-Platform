import React from 'react';
import { Download, Printer } from 'lucide-react';

export default function ReportGenerator({ results, targetReliability, onDownloadCsv }) {
  const actualPercent = results.reliability * 100;
  const meetsTarget = actualPercent >= targetReliability;
  const delta = actualPercent - targetReliability;

  return (
    <section className="panel table-panel report-sheet" style={{ paddingBottom: 24 }}>
      <div className="table-heading">
        <div>
          <h3>Statistical reliability report</h3>
          <p>Formatted summary for documentation, academic submission, or export.</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="export-button" onClick={() => window.print()}>
            <Printer size={16} strokeWidth={1.5} /> Print / PDF
          </button>
          <button type="button" className="export-button" onClick={onDownloadCsv}>
            <Download size={16} strokeWidth={1.5} /> Export CSV
          </button>
        </div>
      </div>

      <div className="report-section">
        <h4>1. Transmission parameters</h4>
        <div className="stat-row"><span>Total transmission attempts (n)</span><strong>{results.attempts}</strong></div>
        <div className="stat-row"><span>Packet success probability (p)</span><strong>{(results.successProbability * 100).toFixed(2)}%</strong></div>
        <div className="stat-row"><span>Minimum required successful packets (k)</span><strong>{results.minimumSuccesses}</strong></div>
        <div className="stat-row"><span>Target system reliability</span><strong>{targetReliability.toFixed(2)}%</strong></div>
        <div className="stat-row"><span>Monte Carlo simulation runs</span><strong>{results.simulationRuns.toLocaleString('en-US')}</strong></div>
      </div>

      <div className="report-section">
        <h4>2. Mathematical model &amp; formulas</h4>
        <p className="report-copy">
          Packet delivery is modeled as a Binomial Distribution X ~ B(n, p), where system reliability is the cumulative
          probability of achieving at least k successful packets: R = P(X ≥ k) = Σ C(n, i) · p^i · (1 − p)^(n − i) for i = k..n.
        </p>
      </div>

      <div className="report-section">
        <h4>3. Probability &amp; statistical metrics</h4>
        <div className="stat-row"><span>System reliability R = P(X ≥ k)</span><strong>{actualPercent.toFixed(4)}%</strong></div>
        <div className="stat-row"><span>Exact threshold P(X = k)</span><strong>{(results.exactThresholdProbability * 100).toFixed(4)}%</strong></div>
        <div className="stat-row"><span>Expected successes E[X] = n·p</span><strong>{results.metrics.expectedSuccesses.toFixed(2)}</strong></div>
        <div className="stat-row"><span>Variance Var(X) = n·p·(1 − p)</span><strong>{results.metrics.variance.toFixed(4)}</strong></div>
        <div className="stat-row"><span>Standard deviation σ</span><strong>{results.metrics.standardDeviation.toFixed(4)}</strong></div>
      </div>

      <div className="report-section">
        <h4>4. Monte Carlo comparison</h4>
        <div className="stat-row"><span>Simulated reliability estimate</span><strong>{(results.simulation.reliabilityEstimate * 100).toFixed(2)}%</strong></div>
        <div className="stat-row"><span>Absolute difference vs. theoretical</span><strong>{(results.simulationDifference * 100).toFixed(2)} pp</strong></div>
      </div>

      <div className="report-section">
        <h4>5. Reliability conclusion</h4>
        <p className="report-copy">
          With n = {results.attempts} attempts and p = {(results.successProbability * 100).toFixed(1)}%, the theoretical
          system reliability is <strong>{actualPercent.toFixed(2)}%</strong>, which{' '}
          <strong>{meetsTarget ? 'meets' : 'does not meet'}</strong> the {targetReliability.toFixed(2)}% target
          ({delta >= 0 ? `+${delta.toFixed(2)}` : delta.toFixed(2)} pp).
        </p>
      </div>
    </section>
  );
}

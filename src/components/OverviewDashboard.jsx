import React from 'react';
import { ArrowUpRight, Bookmark, ShieldCheck, TrendingUp } from 'lucide-react';
import MetricCard from './MetricCard.jsx';
import ScenarioComparison from './ScenarioComparison.jsx';

export default function OverviewDashboard({ results, history, onOpenAnalyzer, onLoadHistory }) {
  const bestHistory = history.length
    ? history.reduce((best, cur) => (cur.reliability > best.reliability ? cur : best), history[0])
    : null;

  return (
    <div className="overview-stack">
      <section className="overview-callout">
        <div className="overview-callout-icon"><ShieldCheck size={16} strokeWidth={1.5} /></div>
        <div>
          <h2>Network reliability summary</h2>
          <p>
            Active model: {results.attempts} attempts at {(results.successProbability * 100).toFixed(0)}% packet success
            with target R = {(results.reliability * 100).toFixed(2)}%.
          </p>
        </div>
        <button type="button" className="overview-link" onClick={onOpenAnalyzer}>
          Open analyzer <ArrowUpRight size={16} strokeWidth={1.5} />
        </button>
      </section>

      <div className="metric-grid overview-metric-grid">
        <MetricCard
          icon={ShieldCheck}
          label="Active system reliability"
          value={`${(results.reliability * 100).toFixed(2)}%`}
          detail={`P(X ≥ ${results.minimumSuccesses}) for n = ${results.attempts}`}
        />
        <MetricCard
          icon={Bookmark}
          label="Saved analyses"
          value={String(history.length)}
          detail="Stored locally in browser"
        />
        <MetricCard
          icon={TrendingUp}
          label="Best saved scenario"
          value={bestHistory ? `${(bestHistory.reliability * 100).toFixed(2)}%` : '—'}
          detail={bestHistory ? `${bestHistory.name} (${bestHistory.attempts} attempts)` : 'Save an analysis to track'}
        />
      </div>

      <ScenarioComparison />

      <section className="panel table-panel" style={{ paddingBottom: 16 }}>
        <div className="table-heading">
          <div>
            <h3>Recent analyses</h3>
            <p>Latest saved transmission configurations.</p>
          </div>
          <span className="table-count">{history.length} total</span>
        </div>
        {history.length === 0 ? (
          <p className="empty-state">No saved analyses yet. Run an analysis in the Reliability analyzer and click Save.</p>
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Analysis</th>
                  <th>Attempts</th>
                  <th>Success rate</th>
                  <th>Min target (k)</th>
                  <th>Reliability R</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {history.slice(0, 5).map((item) => (
                  <tr key={item.id}>
                    <td><strong>{item.name}</strong></td>
                    <td>{item.attempts}</td>
                    <td>{item.successProbability}%</td>
                    <td>{item.minimumSuccesses}</td>
                    <td><strong>{(item.reliability * 100).toFixed(2)}%</strong></td>
                    <td>
                      <button type="button" className="overview-link" onClick={() => onLoadHistory(item)}>
                        Open <ArrowUpRight size={16} strokeWidth={1.5} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

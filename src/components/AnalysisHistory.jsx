import React from 'react';
import { ArrowUpRight, Trash2 } from 'lucide-react';

export default function AnalysisHistory({ history, onLoad, onDelete, onClear }) {
  return (
    <section className="panel table-panel" style={{ paddingBottom: 16 }}>
      <div className="table-heading">
        <div>
          <h3>Analysis history</h3>
          <p>Saved transmission configurations stored locally in your browser.</p>
        </div>
        {history.length > 0 && (
          <button type="button" className="reset-button" onClick={onClear}>
            <Trash2 size={16} strokeWidth={1.5} /> Clear all
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <p className="empty-state">
          No saved analyses yet. Configure a scenario in the Reliability analyzer and click Save to store it here.
        </p>
      ) : (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Analysis</th>
                <th>Attempts (n)</th>
                <th>Success rate (p)</th>
                <th>Min target (k)</th>
                <th>Reliability R</th>
                <th>Saved</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {history.map((item) => (
                <tr key={item.id}>
                  <td><strong>{item.name}</strong></td>
                  <td>{item.attempts}</td>
                  <td>{item.successProbability}%</td>
                  <td>{item.minimumSuccesses}</td>
                  <td><strong>{(item.reliability * 100).toFixed(2)}%</strong></td>
                  <td>{new Date(item.savedAt).toLocaleDateString()}</td>
                  <td style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                    <button type="button" className="export-button" onClick={() => onLoad(item)}>
                      Reopen <ArrowUpRight size={16} strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      className="icon-ghost-button"
                      onClick={() => onDelete(item.id)}
                      aria-label={`Delete ${item.name}`}
                    >
                      <Trash2 size={16} strokeWidth={1.5} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

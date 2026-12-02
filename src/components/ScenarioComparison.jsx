import React, { useMemo, useState } from 'react';
import { Download, Plus, Trash2 } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { binomialDistribution, getBinomialMetrics, probabilityAtLeast } from '../lib/binomial.js';

const defaultScenarios = [
  { id: 's1', name: 'Stable link', attempts: 100, successPercent: 99, minimumSuccesses: 90 },
  { id: 's2', name: 'Typical link', attempts: 100, successPercent: 90, minimumSuccesses: 90 },
  { id: 's3', name: 'Unstable link', attempts: 100, successPercent: 70, minimumSuccesses: 90 },
];

export default function ScenarioComparison() {
  const [scenarios, setScenarios] = useState(defaultScenarios);
  const [draft, setDraft] = useState({ name: '', attempts: '100', successPercent: '95', minimumSuccesses: '90' });

  const evaluated = useMemo(() => {
    return scenarios.map((s) => {
      const p = s.successPercent / 100;
      const dist = binomialDistribution(s.attempts, p);
      const reliability = probabilityAtLeast(dist, s.minimumSuccesses);
      const metrics = getBinomialMetrics(s.attempts, p);
      return {
        ...s,
        reliability,
        reliabilityPercent: Number((reliability * 100).toFixed(2)),
        expectedSuccesses: metrics.expectedSuccesses,
        expectedFailures: metrics.expectedFailures,
      };
    });
  }, [scenarios]);

  const bestScenario = useMemo(() => {
    if (!evaluated.length) return null;
    return evaluated.reduce((best, cur) => (cur.reliability > best.reliability ? cur : best), evaluated[0]);
  }, [evaluated]);

  const handleAdd = (e) => {
    e.preventDefault();
    const attempts = Math.max(1, Math.min(200, Math.round(Number(draft.attempts) || 100)));
    const successPercent = Math.max(0, Math.min(100, Number(draft.successPercent) || 90));
    const minimumSuccesses = Math.max(0, Math.min(attempts, Math.round(Number(draft.minimumSuccesses) || 0)));
    const name = draft.name.trim() || `Scenario ${scenarios.length + 1}`;
    setScenarios((prev) => [...prev, { id: `s-${Date.now()}`, name, attempts, successPercent, minimumSuccesses }]);
    setDraft({ name: '', attempts: '100', successPercent: '95', minimumSuccesses: '90' });
  };

  const handleRemove = (id) => {
    setScenarios((prev) => prev.filter((item) => item.id !== id));
  };

  const exportComparisonCsv = () => {
    const rows = [
      ['Scenario', 'Attempts (n)', 'Success probability (%)', 'Minimum successes (k)', 'Expected successes', 'Expected failures', 'System reliability (%)'],
      ...evaluated.map((s) => [
        s.name,
        s.attempts,
        s.successPercent,
        s.minimumSuccesses,
        s.expectedSuccesses.toFixed(2),
        s.expectedFailures.toFixed(2),
        s.reliabilityPercent.toFixed(2),
      ]),
    ];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(',')).join('\n');
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'packetprob-scenario-comparison.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="panel table-panel" style={{ paddingBottom: 16 }}>
      <div className="table-heading">
        <div>
          <h3>Scenario comparison</h3>
          <p>Compare multiple transmission configurations side by side.</p>
        </div>
        <button type="button" className="export-button" onClick={exportComparisonCsv} disabled={!evaluated.length}>
          <Download size={16} strokeWidth={1.5} /> Export comparison
        </button>
      </div>

      {bestScenario && (
        <div className="comparison-highlight">
          Most reliable: <strong>{bestScenario.name}</strong> ({bestScenario.reliabilityPercent.toFixed(2)}% reliability at {bestScenario.successPercent}% packet success)
        </div>
      )}

      <form className="scenario-form" onSubmit={handleAdd}>
        <input
          type="text"
          placeholder="Scenario name"
          value={draft.name}
          onChange={(e) => setDraft({ ...draft, name: e.target.value })}
        />
        <input
          type="number"
          min="1"
          max="200"
          placeholder="Attempts (n)"
          value={draft.attempts}
          onChange={(e) => setDraft({ ...draft, attempts: e.target.value })}
          aria-label="Attempts"
        />
        <input
          type="number"
          min="0"
          max="100"
          placeholder="Success %"
          value={draft.successPercent}
          onChange={(e) => setDraft({ ...draft, successPercent: e.target.value })}
          aria-label="Success probability percent"
        />
        <input
          type="number"
          min="0"
          max="200"
          placeholder="Min k"
          value={draft.minimumSuccesses}
          onChange={(e) => setDraft({ ...draft, minimumSuccesses: e.target.value })}
          aria-label="Minimum successes"
        />
        <button type="submit" className="primary-button" style={{ flex: '0 0 auto', padding: '0 12px' }}>
          <Plus size={16} strokeWidth={1.5} /> Add scenario
        </button>
      </form>

      <div className="chart-wrap" style={{ height: 220, marginBottom: 16 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={evaluated} margin={{ top: 8, right: 8, left: 0, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
            <YAxis domain={[0, 100]} tickFormatter={(v) => `${v}%`} tickLine={false} axisLine={false} width={44} tick={{ fill: '#64748b', fontSize: 11 }} />
            <Tooltip formatter={(v) => [`${Number(v).toFixed(2)}%`, 'Reliability']} contentStyle={{ border: '1px solid #e2e8f0', borderRadius: 8 }} />
            <Bar dataKey="reliabilityPercent" name="Reliability" fill="#2563eb" radius={[4, 4, 0, 0]} maxBarSize={36} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Scenario</th>
              <th>Attempts (n)</th>
              <th>Success prob.</th>
              <th>Min target (k)</th>
              <th>Expected successes</th>
              <th>Expected failures</th>
              <th>System reliability</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {evaluated.map((s) => (
              <tr key={s.id} className={bestScenario?.id === s.id ? 'meets-target' : ''}>
                <td><strong>{s.name}</strong></td>
                <td>{s.attempts}</td>
                <td>{s.successPercent}%</td>
                <td>{s.minimumSuccesses}</td>
                <td>{s.expectedSuccesses.toFixed(1)}</td>
                <td>{s.expectedFailures.toFixed(1)}</td>
                <td><strong>{s.reliabilityPercent.toFixed(2)}%</strong></td>
                <td>
                  <button
                    type="button"
                    className="icon-ghost-button"
                    onClick={() => handleRemove(s.id)}
                    aria-label={`Remove ${s.name}`}
                  >
                    <Trash2 size={16} strokeWidth={1.5} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

import React, { useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { runConvergenceExperiment } from '../lib/analytics.js';

export default function MonteCarloLab({ attempts, successProbability, minimumSuccesses, theoreticalReliability }) {
  const [seed, setSeed] = useState(0);

  const convergence = useMemo(() => {
    const raw = runConvergenceExperiment({ attempts, successProbability, minimumSuccesses });
    return raw.map((point) => ({
      runs: point.runs,
      label: point.runs.toLocaleString('en-US'),
      simulatedPercent: Number((point.simulatedReliability * 100).toFixed(2)),
    }));
  }, [attempts, successProbability, minimumSuccesses, seed]);

  const theoreticalPercent = Number((theoreticalReliability * 100).toFixed(2));
  const latest = convergence[convergence.length - 1];
  const errorPp = latest ? Math.abs(latest.simulatedPercent - theoreticalPercent).toFixed(2) : '0.00';

  return (
    <section className="panel table-panel" style={{ paddingBottom: 16 }}>
      <div className="table-heading">
        <div>
          <h3>Monte Carlo experiment lab</h3>
          <p>Convergence of simulated reliability toward theoretical R = {theoreticalPercent.toFixed(2)}% as runs increase.</p>
        </div>
        <button type="button" className="export-button" onClick={() => setSeed((s) => s + 1)}>
          <RefreshCw size={16} strokeWidth={1.5} /> Re-run experiment
        </button>
      </div>

      <div className="comparison-highlight">
        At 10,000 runs: simulated <strong>{latest?.simulatedPercent.toFixed(2)}%</strong> vs theoretical <strong>{theoreticalPercent.toFixed(2)}%</strong> (accuracy delta: {errorPp} pp)
      </div>

      <div className="chart-wrap" style={{ height: 220 }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={convergence} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
            <YAxis domain={['auto', 'auto']} tickFormatter={(v) => `${v}%`} tickLine={false} axisLine={false} width={44} tick={{ fill: '#64748b', fontSize: 11 }} />
            <Tooltip
              formatter={(v) => [`${Number(v).toFixed(2)}%`, 'Simulated R']}
              labelFormatter={(l) => `${l} simulation runs`}
              contentStyle={{ border: '1px solid #e2e8f0', borderRadius: 8 }}
            />
            <ReferenceLine y={theoreticalPercent} stroke="#94a3b8" strokeDasharray="4 4" />
            <Line type="monotone" dataKey="simulatedPercent" stroke="#2563eb" strokeWidth={2} dot={{ r: 3, fill: '#2563eb' }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

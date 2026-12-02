import React, { useMemo } from 'react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { computeSensitivitySeries } from '../lib/analytics.js';

export default function SensitivityAnalysis({ attempts, minimumSuccesses }) {
  const series = useMemo(
    () => computeSensitivitySeries(attempts, minimumSuccesses),
    [attempts, minimumSuccesses],
  );

  const chartData = useMemo(
    () => series.map((item) => ({ ...item, reliabilityPercent: Number((item.reliability * 100).toFixed(2)) })),
    [series],
  );

  return (
    <section className="panel table-panel" style={{ paddingBottom: 16 }}>
      <div className="table-heading">
        <div>
          <h3>Sensitivity analysis</h3>
          <p>How system reliability R = P(X ≥ {minimumSuccesses}) responds as packet success probability varies (n = {attempts}).</p>
        </div>
        <span className="table-count">70% – 99% sweep</span>
      </div>

      <div className="chart-wrap" style={{ height: 220, marginBottom: 16 }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis dataKey="probabilityPercent" tickFormatter={(v) => `${v}%`} tickLine={false} axisLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
            <YAxis domain={[0, 100]} tickFormatter={(v) => `${v}%`} tickLine={false} axisLine={false} width={44} tick={{ fill: '#64748b', fontSize: 11 }} />
            <Tooltip
              formatter={(v) => [`${Number(v).toFixed(2)}%`, 'System reliability']}
              labelFormatter={(l) => `Packet success: ${l}%`}
              contentStyle={{ border: '1px solid #e2e8f0', borderRadius: 8 }}
            />
            <Line type="monotone" dataKey="reliabilityPercent" stroke="#2563eb" strokeWidth={2} dot={{ r: 3, fill: '#2563eb' }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Packet success probability</th>
              <th>Failure probability</th>
              <th>Expected successes</th>
              <th>System reliability R</th>
            </tr>
          </thead>
          <tbody>
            {series.map((row) => (
              <tr key={row.probabilityPercent}>
                <td><strong>{row.probabilityPercent}%</strong></td>
                <td>{100 - row.probabilityPercent}%</td>
                <td>{row.expectedSuccesses.toFixed(1)}</td>
                <td><strong>{(row.reliability * 100).toFixed(2)}%</strong></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

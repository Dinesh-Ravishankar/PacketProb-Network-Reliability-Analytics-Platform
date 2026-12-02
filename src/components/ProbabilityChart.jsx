import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const percent = (value) => `${(value * 100).toFixed(1)}%`;

export default function ProbabilityChart({ data }) {
  return (
    <div className="chart-wrap" role="img" aria-label="Theoretical and simulated probabilities for each possible number of successful packets">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 12, right: 8, left: 0, bottom: 4 }} barGap={3}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis dataKey="k" tickLine={false} axisLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
          <YAxis
            tickFormatter={(value) => `${(value * 100).toFixed(0)}%`}
            tickLine={false}
            axisLine={false}
            width={44}
            tick={{ fill: '#64748b', fontSize: 11 }}
          />
          <Tooltip
            formatter={(value) => [percent(value), '']}
            labelFormatter={(label) => `${label} successful packets`}
            contentStyle={{ border: '1px solid #e2e8f0', borderRadius: 8, boxShadow: '0 4px 12px rgba(15, 23, 42, 0.06)' }}
          />
          <Legend iconType="circle" wrapperStyle={{ fontSize: 12, color: '#475569', paddingTop: 12 }} />
          <Bar dataKey="theoretical" name="Theoretical" fill="#2563eb" radius={[4, 4, 0, 0]} maxBarSize={24} />
          <Bar dataKey="simulated" name="Monte Carlo" fill="#94a3b8" radius={[4, 4, 0, 0]} maxBarSize={24} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

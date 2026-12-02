# PacketProb — Network Reliability Analytics Platform

**Capstone Project for Probabilistic Methods and Linear Algebra**

PacketProb is an interactive web application for modeling, simulating, and analyzing packet-level communication reliability using the **Binomial Distribution** and **Monte Carlo simulation**.

---

## Mathematical Foundation

Packet delivery over $n$ independent transmission attempts with constant individual packet success probability $p$ is modeled as a Binomial random variable:

$$X \sim B(n, p)$$

System reliability $R$ is defined as the cumulative probability of achieving at least $k$ successful packets:

$$R = P(X \ge k) = \sum_{i=k}^{n} \binom{n}{i} p^i (1 - p)^{n - i}$$

### Key Metrics
- **Expected Successes**: $E[X] = n \cdot p$
- **Expected Failures**: $n - E[X]$
- **Variance**: $\text{Var}(X) = n \cdot p \cdot (1 - p)$
- **Standard Deviation**: $\sigma = \sqrt{\text{Var}(X)}$

---

## Features

1. **Overview Dashboard**: Read-only summary of active system reliability, saved analyses count, best-performing scenario, and scenario comparison.
2. **Reliability Analyzer**:
   - Configure transmission attempts ($n$), packet success probability ($p$), minimum required successes ($k$), target reliability (%), and Monte Carlo runs.
   - Evaluate whether the configuration meets the reliability target ($R \ge \text{Target}$).
   - Compare theoretical Binomial probabilities against Monte Carlo experimental frequencies.
3. **Sensitivity Analysis**: Sweeps packet success probability from `70%` to `99%` to visualize how link quality impacts system reliability.
4. **Monte Carlo Experiment Lab**: Demonstrates convergence of simulated reliability toward theoretical $R$ as simulation runs increase from `100` to `10,000`.
5. **Scenario Comparison**: Create and compare multiple link configurations (e.g., Stable, Typical, Unstable) with bar charts and CSV export.
6. **Analysis History**: Save, reopen, and manage past analyses in browser `localStorage`.
7. **Statistical Report Generator**: Generate a formatted analytical report with Print/PDF and CSV export.
8. **Model Assumptions & Validation**: Documents the four Binomial Distribution assumptions (fixed $n$, independent trials, constant $p$, binary outcomes) with live parameter validation.

---

## Tech Stack

- **Frontend**: React 18, Vite 6, Tailwind CSS 3
- **Visualization**: Recharts
- **Icons**: Lucide React
- **Testing**: Node.js built-in test runner (`node --test`)

---

## Project Structure

```text
src/
├── components/
│   ├── AnalysisHistory.jsx
│   ├── InputPanel.jsx
│   ├── MetricCard.jsx
│   ├── ModelAssumptions.jsx
│   ├── MonteCarloLab.jsx
│   ├── OverviewDashboard.jsx
│   ├── ProbabilityChart.jsx
│   ├── ReportGenerator.jsx
│   ├── ScenarioComparison.jsx
│   └── SensitivityAnalysis.jsx
├── lib/
│   ├── analytics.js
│   ├── binomial.js
│   └── simulation.js
├── App.jsx
├── index.css
└── main.jsx
tests/
└── binomial.test.js
```

---

## Getting Started

### Prerequisites
- Node.js `>= 20.0.0`

### Install & Run
```bash
npm install
npm run dev
```

### Build for Production
```bash
npm run build
```

### Run Tests
```bash
npm test
```

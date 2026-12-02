import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  ChevronRight,
  CircleHelp,
  Download,
  FileText,
  Gauge,
  History,
  LayoutDashboard,
  Network,
  RadioTower,
  ShieldCheck,
  Signal,
} from 'lucide-react';
import AnalysisHistory from './components/AnalysisHistory.jsx';
import InputPanel from './components/InputPanel.jsx';
import MetricCard from './components/MetricCard.jsx';
import ModelAssumptions from './components/ModelAssumptions.jsx';
import MonteCarloLab from './components/MonteCarloLab.jsx';
import OverviewDashboard from './components/OverviewDashboard.jsx';
import ProbabilityChart from './components/ProbabilityChart.jsx';
import ReportGenerator from './components/ReportGenerator.jsx';
import ScenarioComparison from './components/ScenarioComparison.jsx';
import SensitivityAnalysis from './components/SensitivityAnalysis.jsx';
import { binomialDistribution, getBinomialMetrics, probabilityAtLeast } from './lib/binomial.js';
import { runMonteCarlo } from './lib/simulation.js';

const HISTORY_STORAGE_KEY = 'netreliability-history-v1';

const initialValues = {
  attempts: '10',
  successProbability: '90',
  minimumSuccesses: '8',
  targetReliability: '99',
  simulationRuns: '5000',
};

const formatPercent = (value, digits = 2) => `${(value * 100).toFixed(digits)}%`;
const formatNumber = (value, digits = 2) => value.toFixed(digits);

function validateInputs(values) {
  const attempts = Number(values.attempts);
  const successProbability = Number(values.successProbability) / 100;
  const minimumSuccesses = Number(values.minimumSuccesses);
  const targetReliability = Number(values.targetReliability);
  const simulationRuns = Number(values.simulationRuns);

  if (!Number.isInteger(attempts) || attempts < 1 || attempts > 200) {
    return { error: 'Enter a whole number of transmission attempts between 1 and 200.' };
  }
  if (!Number.isFinite(successProbability) || successProbability < 0 || successProbability > 1) {
    return { error: 'Packet success probability must be between 0% and 100%.' };
  }
  if (!Number.isInteger(minimumSuccesses) || minimumSuccesses < 0 || minimumSuccesses > attempts) {
    return { error: `Minimum successful packets must be a whole number between 0 and ${attempts}.` };
  }
  if (!Number.isFinite(targetReliability) || targetReliability <= 0 || targetReliability > 100) {
    return { error: 'Target reliability must be between 0% and 100%.' };
  }
  if (!Number.isInteger(simulationRuns) || simulationRuns < 100 || simulationRuns > 10000) {
    return { error: 'Choose a simulation count between 1,000 and 10,000.' };
  }
  return { attempts, successProbability, minimumSuccesses, targetReliability, simulationRuns };
}

function calculate(values) {
  const valid = validateInputs(values);
  if (valid.error) throw new Error(valid.error);

  const { attempts, successProbability, minimumSuccesses, targetReliability, simulationRuns } = valid;
  const distribution = binomialDistribution(attempts, successProbability);
  const metrics = getBinomialMetrics(attempts, successProbability);
  const reliability = probabilityAtLeast(distribution, minimumSuccesses);
  const exactThresholdProbability = distribution[minimumSuccesses].probability;
  const simulation = runMonteCarlo({
    attempts,
    successProbability,
    minimumSuccesses,
    runs: simulationRuns,
  });

  const chartData = distribution.map((item, index) => ({
    k: item.k,
    theoretical: item.probability,
    simulated: simulation.distribution[index].probability,
  }));

  return {
    attempts,
    successProbability,
    minimumSuccesses,
    targetReliability,
    simulationRuns,
    distribution,
    chartData,
    reliability,
    exactThresholdProbability,
    allSuccessProbability: distribution[attempts].probability,
    metrics,
    simulation,
    simulationDifference: Math.abs(reliability - simulation.reliabilityEstimate),
  };
}

function downloadCsv(results) {
  const rows = [
    ['Successful packets', 'Theoretical probability', 'Monte Carlo frequency'],
    ...results.chartData.map((row) => [row.k, row.theoretical, row.simulated]),
  ];
  const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(',')).join('\n');
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'packetprob-analysis.csv';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

const navTitles = {
  overview: 'Overview',
  analyzer: 'Reliability analyzer',
  history: 'Analysis history',
  reports: 'Reports',
};

export default function App() {
  const [values, setValues] = useState(initialValues);
  const [results, setResults] = useState(() => calculate(initialValues));
  const [error, setError] = useState('');
  const [activeNav, setActiveNav] = useState('analyzer');
  const [isCalculating, setIsCalculating] = useState(false);
  const [history, setHistory] = useState(() => {
    try {
      const saved = window.localStorage.getItem(HISTORY_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors
    }
  }, [history]);

  const reliabilityLabel = useMemo(() => {
    if (results.reliability >= 0.95) return { label: 'High reliability', tone: 'good' };
    if (results.reliability >= 0.75) return { label: 'Moderate reliability', tone: 'mid' };
    return { label: 'Low reliability', tone: 'low' };
  }, [results.reliability]);

  const handleCalculate = () => {
    setIsCalculating(true);
    setError('');
    window.setTimeout(() => {
      try {
        setResults(calculate(values));
      } catch (calculationError) {
        setError(calculationError.message);
      } finally {
        setIsCalculating(false);
      }
    }, 30);
  };

  const handleReset = () => {
    setValues(initialValues);
    setResults(calculate(initialValues));
    setError('');
  };

  const handleSaveToHistory = () => {
    const entry = {
      id: `h-${Date.now()}`,
      name: `Scenario ${String(history.length + 1).padStart(2, '0')}`,
      attempts: results.attempts,
      successProbability: Math.round(results.successProbability * 100),
      minimumSuccesses: results.minimumSuccesses,
      targetReliability: results.targetReliability,
      simulationRuns: results.simulationRuns,
      reliability: results.reliability,
      savedAt: new Date().toISOString(),
    };
    setHistory((prev) => [entry, ...prev]);
  };

  const handleLoadHistory = (item) => {
    const nextValues = {
      attempts: String(item.attempts),
      successProbability: String(item.successProbability),
      minimumSuccesses: String(item.minimumSuccesses),
      targetReliability: String(item.targetReliability ?? 99),
      simulationRuns: String(item.simulationRuns ?? 5000),
    };
    setValues(nextValues);
    setResults(calculate(nextValues));
    setError('');
    setActiveNav('analyzer');
  };

  const handleDeleteHistory = (id) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  const currentParams = `${results.attempts} attempts · ${formatPercent(results.successProbability)} packet success · minimum ${results.minimumSuccesses} successes`;
  const actualPercent = results.reliability * 100;
  const targetDelta = actualPercent - results.targetReliability;
  const meetsTarget = actualPercent >= results.targetReliability;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-lockup">
          <div className="brand-mark"><Network size={16} strokeWidth={1.5} /></div>
          <div>
            <div className="brand-name">packet<span>prob</span></div>
            <div className="brand-caption">Network analytics</div>
          </div>
        </div>

        <div className="sidebar-section-label">Workspace</div>
        <nav className="side-nav" aria-label="Main navigation">
          <button className={`nav-item ${activeNav === 'overview' ? 'active' : ''}`} onClick={() => setActiveNav('overview')}>
            <LayoutDashboard size={16} strokeWidth={1.5} /> Overview
          </button>
          <button className={`nav-item ${activeNav === 'analyzer' ? 'active' : ''}`} onClick={() => setActiveNav('analyzer')}>
            <BarChart3 size={16} strokeWidth={1.5} /> Reliability analyzer
            <ChevronRight className="nav-chevron" size={16} strokeWidth={1.5} />
          </button>
          <button className={`nav-item ${activeNav === 'history' ? 'active' : ''}`} onClick={() => setActiveNav('history')}>
            <History size={16} strokeWidth={1.5} /> Analysis history
          </button>
          <button className={`nav-item ${activeNav === 'reports' ? 'active' : ''}`} onClick={() => setActiveNav('reports')}>
            <FileText size={16} strokeWidth={1.5} /> Reports
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-tip-icon"><CircleHelp size={16} strokeWidth={1.5} /></div>
          <div className="sidebar-tip-title">Model assumptions</div>
          <p>Each packet attempt is independent and has the same success probability.</p>
          <div className="sidebar-version">PacketProb <span>v1.0</span></div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumbs"><span>Workspace</span><ChevronRight size={16} strokeWidth={1.5} /><strong>{navTitles[activeNav]}</strong></div>
          <div className="topbar-right">
            <span className="mode-pill"><span className="status-dot" /> Local analysis</span>
            <div className="avatar">NR</div>
          </div>
        </header>

        <div className="content-wrap">
          <section className="page-intro">
            <div>
              <div className="intro-kicker"><RadioTower size={16} strokeWidth={1.5} /> Probability-based network analysis</div>
              <h1>{activeNav === 'overview' ? 'Network reliability overview' : navTitles[activeNav]}</h1>
              <p>Model packet delivery outcomes with the Binomial Distribution and validate them through Monte Carlo simulation.</p>
            </div>
            <div className="intro-badge"><ShieldCheck size={16} strokeWidth={1.5} /> Statistical model</div>
          </section>

          {activeNav === 'overview' && (
            <OverviewDashboard
              results={results}
              history={history}
              onOpenAnalyzer={() => setActiveNav('analyzer')}
              onLoadHistory={handleLoadHistory}
            />
          )}

          {activeNav === 'history' && (
            <AnalysisHistory
              history={history}
              onLoad={handleLoadHistory}
              onDelete={handleDeleteHistory}
              onClear={handleClearHistory}
            />
          )}

          {activeNav === 'reports' && (
            <ReportGenerator
              results={results}
              targetReliability={results.targetReliability}
              onDownloadCsv={() => downloadCsv(results)}
            />
          )}

          {activeNav === 'analyzer' && (
            <>
              <div className="module-label-row">
                <div><span className="module-number">01</span><span>Transmission simulation &amp; probability engine</span></div>
                <span className="module-line" />
              </div>

              <div className="workspace-grid">
                <InputPanel
                  values={values}
                  onChange={setValues}
                  onCalculate={handleCalculate}
                  onReset={handleReset}
                  onSave={handleSaveToHistory}
                  isCalculating={isCalculating}
                />

                <section className="results-column">
                  {error && <div className="error-banner" role="alert">{error}</div>}
                  <div className="result-heading-row">
                    <div>
                      <div className="eyebrow">Live analysis</div>
                      <h2>Reliability snapshot</h2>
                      <p>Current scenario: {currentParams}</p>
                    </div>
                    <button className="export-button" onClick={() => downloadCsv(results)}><Download size={16} strokeWidth={1.5} /> Export CSV</button>
                  </div>

                  <div className={`target-evaluation ${meetsTarget ? 'pass' : 'fail'}`}>
                    <div>
                      <strong>{meetsTarget ? 'Meets reliability target' : 'Below reliability target'}</strong>
                      <span>
                        Actual R = P(X ≥ {results.minimumSuccesses}) is {actualPercent.toFixed(2)}% vs {results.targetReliability.toFixed(2)}% target
                        ({targetDelta >= 0 ? `+${targetDelta.toFixed(2)}` : targetDelta.toFixed(2)} pp)
                      </span>
                    </div>
                    <span className={`target-pill ${meetsTarget ? 'pass' : 'fail'}`}>
                      {meetsTarget ? 'Target met' : 'Target missed'}
                    </span>
                  </div>

                  <div className="metric-grid">
                    <MetricCard
                      icon={ShieldCheck}
                      label="System reliability"
                      value={formatPercent(results.reliability)}
                      detail={`R = P(X ≥ ${results.minimumSuccesses}) successful packets`}
                      tone="green"
                    />
                    <MetricCard
                      icon={ArrowUpRight}
                      label="Expected successes"
                      value={formatNumber(results.metrics.expectedSuccesses)}
                      detail={`Out of ${results.attempts} packet attempts`}
                      tone="blue"
                    />
                    <MetricCard
                      icon={ArrowDownRight}
                      label="Expected packet losses"
                      value={formatNumber(results.metrics.expectedFailures)}
                      detail="Expected unsuccessful transmissions"
                      tone="orange"
                    />
                    <MetricCard
                      icon={Gauge}
                      label="Exact threshold probability"
                      value={formatPercent(results.exactThresholdProbability)}
                      detail={`Probability of exactly ${results.minimumSuccesses} successes`}
                      tone="violet"
                    />
                  </div>

                  <div className="module-label-row second-module-label">
                    <div><span className="module-number">02</span><span>Reliability analytics &amp; visualization</span></div>
                    <span className="module-line" />
                  </div>

                  <section className="panel chart-panel">
                    <div className="chart-heading">
                      <div>
                        <h2>Transmission outcome distribution</h2>
                        <p>Probability of observing each possible successful packet count.</p>
                      </div>
                      <span className={`reliability-status ${reliabilityLabel.tone}`}><span />{reliabilityLabel.label}</span>
                    </div>
                    <ProbabilityChart data={results.chartData} />
                  </section>

                  <div className="bottom-grid">
                    <section className="panel stats-panel">
                      <div className="small-panel-heading"><div><h3>Statistical summary</h3><p>Binomial model parameters</p></div><BarChart3 size={16} strokeWidth={1.5} /></div>
                      <div className="stat-row"><span>Packet success probability</span><strong>{formatPercent(results.successProbability)}</strong></div>
                      <div className="stat-row"><span>Packet failure probability</span><strong>{formatPercent(1 - results.successProbability)}</strong></div>
                      <div className="stat-row"><span>Variance</span><strong>{formatNumber(results.metrics.variance)}</strong></div>
                      <div className="stat-row"><span>Standard deviation</span><strong>{formatNumber(results.metrics.standardDeviation)}</strong></div>
                      <div className="stat-row"><span>All packets succeed</span><strong>{formatPercent(results.allSuccessProbability)}</strong></div>
                    </section>

                    <section className="panel simulation-panel">
                      <div className="small-panel-heading"><div><h3>Simulation validation</h3><p>{results.simulationRuns.toLocaleString('en-US')} Monte Carlo batches</p></div><Activity size={16} strokeWidth={1.5} /></div>
                      <div className="simulation-value">{formatPercent(results.simulation.reliabilityEstimate)}</div>
                      <div className="simulation-caption">Simulated probability of meeting the target</div>
                      <div className="comparison-track"><span style={{ width: `${Math.min(100, results.simulation.reliabilityEstimate * 100)}%` }} /></div>
                      <div className="comparison-row"><span>Theoretical</span><strong>{formatPercent(results.reliability)}</strong></div>
                      <div className="comparison-row"><span>Absolute difference</span><strong>{(results.simulationDifference * 100).toFixed(2)} pp</strong></div>
                      <div className="simulation-note"><CheckCircle2 size={16} strokeWidth={1.5} /> Simulation is an estimate; small differences are expected.</div>
                    </section>
                  </div>

                  <SensitivityAnalysis attempts={results.attempts} minimumSuccesses={results.minimumSuccesses} />

                  <MonteCarloLab
                    attempts={results.attempts}
                    successProbability={results.successProbability}
                    minimumSuccesses={results.minimumSuccesses}
                    theoreticalReliability={results.reliability}
                  />

                  <ScenarioComparison />

                  <section className="panel table-panel">
                    <div className="table-heading">
                      <div><h3>Probability breakdown</h3><p>Detailed results for each possible number of successful packets.</p></div>
                      <span className="table-count">{results.attempts + 1} outcomes</span>
                    </div>
                    <div className="table-scroll">
                      <table>
                        <thead><tr><th>Successful packets</th><th>Failed packets</th><th>Theoretical probability</th><th>Simulated frequency</th><th>Target status</th></tr></thead>
                        <tbody>
                          {results.chartData.map((row) => (
                            <tr key={row.k} className={row.k >= results.minimumSuccesses ? 'meets-target' : ''}>
                              <td><strong>{row.k}</strong></td>
                              <td>{results.attempts - row.k}</td>
                              <td>{formatPercent(row.theoretical, 3)}</td>
                              <td>{formatPercent(row.simulated, 3)}</td>
                              <td>{row.k >= results.minimumSuccesses ? <span className="target-pill pass">Meets target</span> : <span className="target-pill fail">Below target</span>}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>

                  <ModelAssumptions
                    attempts={results.attempts}
                    successProbability={results.successProbability}
                    minimumSuccesses={results.minimumSuccesses}
                  />

                  <div className="method-note"><Signal size={16} strokeWidth={1.5} /><span><strong>Model note:</strong> Results are based on independent packet attempts with a constant success probability. This is a mathematical model, not a measurement of a live network.</span></div>
                </section>
              </div>
            </>
          )}

          <footer className="app-footer"><span>PacketProb · Probability-based communication analysis</span><span>Built for statistical exploration</span></footer>
        </div>
      </main>

      <nav className="mobile-nav" aria-label="Mobile navigation">
        <button className={`mobile-nav-item ${activeNav === 'overview' ? 'active' : ''}`} onClick={() => setActiveNav('overview')}>
          <LayoutDashboard size={16} strokeWidth={1.5} />
          <span>Overview</span>
        </button>
        <button className={`mobile-nav-item ${activeNav === 'analyzer' ? 'active' : ''}`} onClick={() => setActiveNav('analyzer')}>
          <BarChart3 size={16} strokeWidth={1.5} />
          <span>Analyzer</span>
        </button>
        <button className={`mobile-nav-item ${activeNav === 'history' ? 'active' : ''}`} onClick={() => setActiveNav('history')}>
          <History size={16} strokeWidth={1.5} />
          <span>History</span>
        </button>
        <button className={`mobile-nav-item ${activeNav === 'reports' ? 'active' : ''}`} onClick={() => setActiveNav('reports')}>
          <FileText size={16} strokeWidth={1.5} />
          <span>Reports</span>
        </button>
      </nav>
    </div>
  );
}

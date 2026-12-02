import React from 'react';
import { Activity, BookmarkPlus, RotateCcw, SlidersHorizontal } from 'lucide-react';

const presets = [
  { label: 'Stable link', probability: 0.99 },
  { label: 'Typical link', probability: 0.9 },
  { label: 'Unstable link', probability: 0.7 },
];

export default function InputPanel({ values, onChange, onCalculate, onReset, onSave, isCalculating }) {
  const update = (field, value) => onChange({ ...values, [field]: value });

  return (
    <section className="panel input-panel">
      <div className="panel-heading">
        <div>
          <div className="eyebrow">Module 01</div>
          <h2>Transmission setup</h2>
          <p>Define a packet transmission scenario.</p>
        </div>
        <span className="panel-icon"><Activity size={16} strokeWidth={1.5} /></span>
      </div>

      <div className="field-group">
        <div className="field-topline">
          <label htmlFor="attempts">Transmission attempts</label>
          <span className="field-unit">n</span>
        </div>
        <input
          id="attempts"
          type="number"
          min="1"
          max="200"
          step="1"
          value={values.attempts}
          onChange={(event) => update('attempts', event.target.value)}
        />
        <span className="field-help">Number of packets in one transmission batch (1–200).</span>
      </div>

      <div className="field-group">
        <div className="field-topline">
          <label htmlFor="successProbability">Packet success probability</label>
          <strong className="field-value">{values.successProbability}%</strong>
        </div>
        <input
          id="successProbability"
          className="range-input"
          type="range"
          min="0"
          max="100"
          step="1"
          value={values.successProbability}
          onChange={(event) => update('successProbability', event.target.value)}
        />
        <div className="range-labels"><span>0% · Unreliable</span><span>100% · Perfect</span></div>
      </div>

      <div className="field-group">
        <div className="field-topline">
          <label htmlFor="threshold">Minimum successful packets</label>
          <span className="field-unit">x ≥</span>
        </div>
        <input
          id="threshold"
          type="number"
          min="0"
          max={values.attempts || 200}
          step="1"
          value={values.minimumSuccesses}
          onChange={(event) => update('minimumSuccesses', event.target.value)}
        />
        <span className="field-help">The minimum number of packets required for the batch to meet the reliability target.</span>
      </div>

      <div className="field-group">
        <div className="field-topline">
          <label htmlFor="targetReliability">Target reliability</label>
          <span className="field-unit">%</span>
        </div>
        <input
          id="targetReliability"
          type="number"
          min="1"
          max="99.99"
          step="0.1"
          value={values.targetReliability}
          onChange={(event) => update('targetReliability', event.target.value)}
        />
        <span className="field-help">Required system reliability threshold to evaluate against R = P(X ≥ k).</span>
      </div>

      <div className="field-group compact-field">
        <div className="field-topline">
          <label htmlFor="simulationRuns">Monte Carlo simulation runs</label>
          <span className="field-unit">Runs</span>
        </div>
        <select
          id="simulationRuns"
          value={values.simulationRuns}
          onChange={(event) => update('simulationRuns', event.target.value)}
        >
          <option value="1000">1,000 runs</option>
          <option value="2500">2,500 runs</option>
          <option value="5000">5,000 runs</option>
          <option value="10000">10,000 runs</option>
        </select>
      </div>

      <div className="preset-block">
        <div className="preset-heading"><SlidersHorizontal size={16} strokeWidth={1.5} /> Quick scenarios</div>
        <div className="preset-list">
          {presets.map((preset) => (
            <button
              type="button"
              className={`preset-button ${Number(values.successProbability) === preset.probability * 100 ? 'selected' : ''}`}
              key={preset.label}
              onClick={() => update('successProbability', String(preset.probability * 100))}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="form-actions">
        <button type="button" className="primary-button" onClick={onCalculate} disabled={isCalculating}>
          <Activity size={16} strokeWidth={1.5} /> {isCalculating ? 'Calculating…' : 'Run analysis'}
        </button>
        {onSave && (
          <button type="button" className="reset-button" onClick={onSave} aria-label="Save scenario to history">
            <BookmarkPlus size={16} strokeWidth={1.5} />
            Save
          </button>
        )}
        <button type="button" className="reset-button" onClick={onReset} aria-label="Reset parameters">
          <RotateCcw size={16} strokeWidth={1.5} />
          Reset
        </button>
      </div>
    </section>
  );
}

import React, { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { api } from '../services/api';
import { useFestival } from '../hooks/FestivalContext';

export default function ComplexityPage() {
  const { volunteers, activities, config } = useFestival();
  const [vParam, setVParam] = useState(volunteers.length || 8);
  const [sParam, setSParam] = useState(activities.length || 8);
  const [capParam, setCapParam] = useState(config?.maxSlotsPerVolunteer || 1);
  const [analysis, setAnalysis] = useState(null);

  useEffect(() => {
    setVParam(volunteers.length || 8);
    setSParam(activities.length || 8);
    setCapParam(config?.maxSlotsPerVolunteer || 1);
  }, [volunteers.length, activities.length, config?.maxSlotsPerVolunteer]);

  useEffect(() => {
    api.getComplexityAnalysis({ v: vParam, s: sParam, cap: capParam })
      .then(setAnalysis)
      .catch(() => {});
  }, [vParam, sParam, capParam]);

  const formatBytes = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div>
      <div style={{ marginBottom: 18 }}>
        <h1 style={{ margin: 0, fontSize: 22 }}>Time & Space Complexity Analysis</h1>
        <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--text-secondary)' }}>
          Mathematical theoretical bounds vs. actual measured execution statistics from the Java solver.
        </p>
      </div>

      {/* Interactive V, S, Cap controls */}
      <div className="card" style={{ marginBottom: 18 }}>
        <h3 className="card-title" style={{ marginBottom: 12 }}>Interactive Theoretical Growth Explorer</h3>
        <div className="grid-3">
          <div>
            <label className="field-label">Volunteers (V): <strong>{vParam}</strong></label>
            <input type="range" min={1} max={30} value={vParam} onChange={(e) => setVParam(Number(e.target.value))} style={{ width: '100%' }} />
          </div>
          <div>
            <label className="field-label">Activity Slots (S): <strong>{sParam}</strong></label>
            <input type="range" min={1} max={20} value={sParam} onChange={(e) => setSParam(Number(e.target.value))} style={{ width: '100%' }} />
          </div>
          <div>
            <label className="field-label">Volunteer Capacity: <strong>{capParam}</strong></label>
            <input type="range" min={1} max={4} value={capParam} onChange={(e) => setCapParam(Number(e.target.value))} style={{ width: '100%' }} />
          </div>
        </div>
      </div>

      {analysis && (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-label">Time Complexity</div>
              <div className="stat-value mono" style={{ fontSize: 19, color: 'var(--accent)' }}>
                {analysis.timeComplexityFormula}
              </div>
              <div className="stat-meta">{analysis.theoreticalTransitions.toLocaleString()} theoretical ops</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Theoretical State Space</div>
              <div className="stat-value mono">{analysis.theoreticalStateSpace.toLocaleString()}</div>
              <div className="stat-meta">(V + 1) × 2^S states</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Estimated DP Table Memory</div>
              <div className="stat-value mono">{formatBytes(analysis.estimatedMemoryBytes)}</div>
              <div className="stat-meta">16 bytes per state (score + parent + choice)</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Latest Measured Run</div>
              <div className="stat-value mono">
                {analysis.latestMeasuredStats ? `${analysis.latestMeasuredStats.executionTimeMs} ms` : 'Not Run'}
              </div>
              <div className="stat-meta">
                {analysis.latestMeasuredStats
                  ? `${analysis.latestMeasuredStats.reachableStates.toLocaleString()} reachable states`
                  : 'Run solver to measure'}
              </div>
            </div>
          </div>

          <div className="card" style={{ marginBottom: 18 }}>
            <h3 className="card-title" style={{ marginBottom: 10 }}>Exponential State & Transition Growth (as S increases)</h3>
            <p style={{ margin: '0 0 14px', fontSize: 13, color: 'var(--text-secondary)' }}>
              {analysis.generalizedNote}
            </p>
            <div style={{ height: 280 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={analysis.growthCurve}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                  <XAxis dataKey="slots" stroke="var(--text-secondary)" label={{ value: 'Slots (S)', position: 'insideBottom', offset: -4 }} />
                  <YAxis stroke="var(--text-secondary)" />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="states" name="States (V+1)·2^S" stroke="#3b82f6" strokeWidth={2} />
                  <Line type="monotone" dataKey="transitions" name="Transitions" stroke="#10b981" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}

      <div className="grid-2">
        <div className="card">
          <h3 className="card-title" style={{ marginBottom: 10 }}>Why S Drives Exponential Growth</h3>
          <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', margin: 0, lineHeight: 1.65 }}>
            The bitmask encodes which of the <code className="mono">S</code> activity slots are occupied, producing{' '}
            <code className="mono">2^S</code> distinct subsets. Meanwhile, volunteers <code className="mono">V</code> are
            processed linearly in layers <code className="mono">i = 0..V</code>. Thus, doubling <code className="mono">V</code>{' '}
            only doubles runtime, whereas adding 1 slot doubles the state space.
          </p>
        </div>
        <div className="card">
          <h3 className="card-title" style={{ marginBottom: 10 }}>Rolling DP Optimization & Limitations</h3>
          <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', margin: 0, lineHeight: 1.65 }}>
            If only the optimal score is needed, a 2-row rolling array reduces space from{' '}
            <code className="mono">O(V · 2^S)</code> to <code className="mono">O(2^S)</code>. However, full assignment
            reconstruction requires storing predecessor pointers across all <code className="mono">V</code> layers. Practically,
            Bitmask DP scales cleanly up to <code className="mono">S ≤ 20</code> slots.
          </p>
        </div>
      </div>
    </div>
  );
}

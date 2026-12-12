import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, Save, Binary, BarChart3, CheckCircle2, XCircle, Info } from 'lucide-react';
import { useFestival } from '../hooks/FestivalContext';
import { api } from '../services/api';
import { useToast } from '../components/ToastProvider';

export default function AllocationEnginePage() {
  const {
    volunteers,
    activities,
    compatibility,
    config,
    latestResult,
    solving,
    runAllocation,
    setConfig,
  } = useFestival();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [localCfg, setLocalCfg] = useState(config || {
    mandatoryPolicy: 'RESPECT_ACTIVITY_FLAGS',
    maxSlotsPerVolunteer: 1,
    tieBreakingPolicy: 'PREFER_MORE_SLOTS_FILLED',
    includeTrace: true,
    maxTraceEvents: 2500,
    showUnassignedVolunteers: true,
    minScore: -10,
    maxScore: 10,
  });

  useEffect(() => {
    if (config) setLocalCfg(config);
  }, [config]);

  const handleSaveAndSolve = async () => {
    try {
      const saved = await api.saveConfig(localCfg);
      setConfig(saved);
      const res = await runAllocation();
      addToast(
        res.feasible
          ? `Solved optimally! Score = ${res.totalScore} in ${res.statistics.executionTimeMs} ms`
          : 'Solved: No feasible assignment satisfies all mandatory slots.',
        res.feasible ? 'success' : 'error'
      );
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleSaveOnly = async () => {
    try {
      const saved = await api.saveConfig(localCfg);
      setConfig(saved);
      addToast('Allocation configuration saved.', 'success');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const incompatibleCount = compatibility.filter((c) => !c.compatible).length;

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 18 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22 }}>Allocation Configuration & Engine</h1>
          <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--text-secondary)' }}>
            Configure constraints and execute the Java 21 Bitmask DP solver.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" className="btn" onClick={handleSaveOnly}>
            <Save size={15} /> Save Policy
          </button>
          <button type="button" className="btn btn-primary" onClick={handleSaveAndSolve} disabled={solving}>
            <Play size={15} /> {solving ? 'Running Java Bitmask DP...' : 'Run Allocation Engine'}
          </button>
        </div>
      </div>

      {/* Modeling Assumption Note */}
      <div className="card" style={{ marginBottom: 18, padding: '12px 16px', display: 'flex', alignItems: 'flex-start', gap: 10 }}>
        <Info size={17} color="var(--accent)" style={{ marginTop: 2, flexShrink: 0 }} />
        <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
          <strong>Modeling Assumption:</strong> The university problem explicitly requires{' '}
          <em>at most one volunteer per slot</em>, but leaves volunteer capacity open. By default, FestivalFlow sets{' '}
          <code className="mono">maxSlotsPerVolunteer = 1</code> (1-to-1 matching, <code className="mono">O(V·S·2^S)</code>).
          You can adjust this below to test generalized multi-slot subsets (<code className="mono">O(V·3^S)</code>).
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 18 }}>
        {/* Configuration Form */}
        <div className="card">
          <h3 className="card-title" style={{ marginBottom: 14 }}>Allocation Policy Configuration</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label className="field-label">Slot Allocation Policy</label>
              <select
                className="select"
                value={localCfg.mandatoryPolicy}
                onChange={(e) => setLocalCfg({ ...localCfg, mandatoryPolicy: e.target.value })}
              >
                <option value="RESPECT_ACTIVITY_FLAGS">Respect Each Activity&apos;s Mandatory/Optional Flag</option>
                <option value="ALL_MANDATORY">Force All Slots Mandatory</option>
                <option value="ALL_OPTIONAL">Treat All Slots as Optional</option>
              </select>
            </div>

            <div className="grid-2">
              <div>
                <label className="field-label">Max Slots Per Volunteer</label>
                <input
                  type="number"
                  min={1}
                  max={12}
                  className="input"
                  value={localCfg.maxSlotsPerVolunteer}
                  onChange={(e) => setLocalCfg({ ...localCfg, maxSlotsPerVolunteer: Number(e.target.value) || 1 })}
                />
              </div>
              <div>
                <label className="field-label">Tie-Breaking Policy</label>
                <select
                  className="select"
                  value={localCfg.tieBreakingPolicy}
                  onChange={(e) => setLocalCfg({ ...localCfg, tieBreakingPolicy: e.target.value })}
                >
                  <option value="PREFER_MORE_SLOTS_FILLED">Prefer More Slots Filled</option>
                  <option value="PREFER_HIGHER_PRIORITY_SLOTS">Prefer Higher Priority Slots</option>
                  <option value="FIRST_FOUND">First Optimal Found</option>
                </select>
              </div>
            </div>

            <div className="grid-2">
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={localCfg.includeTrace}
                  onChange={(e) => setLocalCfg({ ...localCfg, includeTrace: e.target.checked })}
                />
                Record DP Execution Trace
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={localCfg.showUnassignedVolunteers}
                  onChange={(e) => setLocalCfg({ ...localCfg, showUnassignedVolunteers: e.target.checked })}
                />
                Show Unassigned Volunteers
              </label>
            </div>
          </div>
        </div>

        {/* Input Summary */}
        <div className="card">
          <h3 className="card-title" style={{ marginBottom: 14 }}>Pre-Execution Input Summary</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: 13.5 }}>
            <div className="stat-card">
              <div className="stat-label">Input Dimensions (V × S)</div>
              <div className="stat-value mono">{volunteers.length} × {activities.length}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Bitmask Space (2^S)</div>
              <div className="stat-value mono">{(1 << Math.min(20, activities.length)).toLocaleString()}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Incompatible Restrictions</div>
              <div className="stat-value" style={{ color: 'var(--danger)' }}>{incompatibleCount}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Capacity Model</div>
              <div className="stat-value" style={{ fontSize: 16 }}>
                {localCfg.maxSlotsPerVolunteer === 1 ? '1 Slot / Vol' : `Up to ${localCfg.maxSlotsPerVolunteer} Slots`}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Execution Results & Statistics */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Java Solver Execution Report</h3>
            <p className="card-subtitle">Actual state counts and timings measured by BitmaskDpSolver.java</p>
          </div>
          {latestResult && (
            <span className={`badge ${latestResult.feasible ? 'badge-green' : 'badge-red'}`}>
              {latestResult.feasible ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
              {latestResult.feasible ? `Score: ${latestResult.totalScore}` : 'Infeasible'}
            </span>
          )}
        </div>

        {!latestResult ? (
          <div style={{ textAlign: 'center', padding: 28, color: 'var(--text-secondary)' }}>
            Click <strong>Run Allocation Engine</strong> above to execute the Java Bitmask DP solver.
          </div>
        ) : (
          <div>
            <p style={{ margin: '0 0 16px', fontSize: 14 }}>{latestResult.statusMessage}</p>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-label">Execution Time</div>
                <div className="stat-value mono">{latestResult.statistics.executionTimeMs} ms</div>
                <div className="stat-meta">{latestResult.statistics.executionTimeNs.toLocaleString()} ns</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Theoretical States</div>
                <div className="stat-value mono">{latestResult.statistics.theoreticalStates.toLocaleString()}</div>
                <div className="stat-meta">(V+1) × 2^S</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Reachable States</div>
                <div className="stat-value mono" style={{ color: 'var(--accent)' }}>
                  {latestResult.statistics.reachableStates.toLocaleString()}
                </div>
                <div className="stat-meta">Non-NEG_INF cells</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Processed States</div>
                <div className="stat-value mono">{latestResult.statistics.processedStates.toLocaleString()}</div>
                <div className="stat-meta">Expanded states</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Valid Transitions</div>
                <div className="stat-value mono">{latestResult.statistics.validTransitions.toLocaleString()}</div>
                <div className="stat-meta">
                  Skip: {latestResult.statistics.skippedTransitions} | Assign: {latestResult.statistics.assignmentTransitions}
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Rejected Transitions</div>
                <div className="stat-value mono" style={{ color: 'var(--warning)' }}>
                  {latestResult.statistics.rejectedTransitions.toLocaleString()}
                </div>
                <div className="stat-meta">Occupied / Incompatible</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button type="button" className="btn" onClick={() => navigate('/dashboard/simulator')}>
                <Binary size={15} /> Open Interactive DP Simulator
              </button>
              <button type="button" className="btn btn-primary" onClick={() => navigate('/dashboard/results')}>
                <BarChart3 size={15} /> View Assignment Mapping & Charts
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

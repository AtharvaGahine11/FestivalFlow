import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, Ban, CheckCircle2, Sparkles } from 'lucide-react';
import { useFestival } from '../hooks/FestivalContext';
import { api } from '../services/api';
import { useToast } from '../components/ToastProvider';

export default function CompatibilityMatrixPage() {
  const { volunteers, activities, compatibility, config, refreshAll, runAllocation, solving } = useFestival();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [highlightBest, setHighlightBest] = useState(true);
  const [highlightBlocked, setHighlightBlocked] = useState(true);

  const cellMap = useMemo(() => {
    const m = new Map();
    compatibility.forEach((c) => m.set(`${c.volunteerId}::${c.activityId}`, c));
    return m;
  }, [compatibility]);

  const rowMax = useMemo(() => {
    const maxMap = new Map();
    volunteers.forEach((v) => {
      let best = -Infinity;
      activities.forEach((a) => {
        const c = cellMap.get(`${v.id}::${a.id}`);
        if (c && c.compatible && c.score > best) best = c.score;
      });
      maxMap.set(v.id, best);
    });
    return maxMap;
  }, [volunteers, activities, cellMap]);

  const updateCell = async (volunteerId, activityId, score, compatible) => {
    try {
      await api.updateCompatibility({ volunteerId, activityId, score, compatible });
      await refreshAll();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleSolve = async () => {
    try {
      const res = await runAllocation();
      addToast(
        res.feasible ? `Optimal score: ${res.totalScore}` : 'Infeasible under current restrictions',
        res.feasible ? 'success' : 'error'
      );
      navigate('/dashboard/results');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const minScore = config?.minScore ?? -10;
  const maxScore = config?.maxScore ?? 10;

  const getCellStyle = (cell, isRowBest) => {
    if (!cell.compatible) {
      return {
        background: highlightBlocked ? 'var(--danger-soft)' : 'var(--bg-elevated)',
        borderColor: highlightBlocked ? 'var(--danger)' : 'var(--border-subtle)',
      };
    }
    if (highlightBest && isRowBest) {
      return {
        background: 'var(--success-soft)',
        borderColor: 'var(--success)',
      };
    }
    if (cell.score >= 8) return { background: 'rgba(16, 185, 129, 0.08)' };
    if (cell.score >= 5) return { background: 'rgba(59, 130, 246, 0.08)' };
    return { background: 'rgba(245, 158, 11, 0.08)' };
  };

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 16 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22 }}>Compatibility Matrix</h1>
          <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--text-secondary)' }}>
            Configure <code className="mono">C[i][j]</code> scores (range {minScore} to {maxScore}) and eligibility flags independently.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button
            type="button"
            className={`btn btn-sm ${highlightBest ? 'btn-primary' : ''}`}
            onClick={() => setHighlightBest((v) => !v)}
          >
            <Sparkles size={14} /> Highlight Best
          </button>
          <button
            type="button"
            className={`btn btn-sm ${highlightBlocked ? 'btn-danger' : ''}`}
            onClick={() => setHighlightBlocked((v) => !v)}
          >
            <Ban size={14} /> Highlight Incompatible
          </button>
          <button type="button" className="btn btn-primary" onClick={handleSolve} disabled={solving}>
            <Play size={15} /> {solving ? 'Solving...' : 'Generate Optimal Allocation'}
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="card" style={{ marginBottom: 16, padding: '12px 16px', display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'center' }}>
        <span style={{ fontSize: 12.5, fontWeight: 600 }}>Legend:</span>
        <span className="badge badge-green">High Compatibility (8–10)</span>
        <span className="badge badge-blue">Medium Compatibility (5–7)</span>
        <span className="badge badge-amber">Low / Negative (&lt; 5)</span>
        <span className="badge badge-red">Incompatible (Restricted x[i][j] = 0)</span>
      </div>

      <div className="card">
        <div className="table-wrapper" tabIndex={0} role="region" aria-label="Compatibility matrix table">
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ position: 'sticky', left: 0, zIndex: 3, background: 'var(--bg-elevated)' }}>
                  Volunteer \ Slot
                </th>
                {activities.map((a, j) => (
                  <th key={a.id} style={{ minWidth: 130 }}>
                    <div>{a.name}</div>
                    <div className="mono" style={{ fontSize: 11, fontWeight: 400, color: 'var(--text-muted)' }}>
                      bit {j} • {a.mandatory ? 'Mandatory' : 'Optional'}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {volunteers.map((v) => (
                <tr key={v.id}>
                  <th style={{ position: 'sticky', left: 0, zIndex: 1, background: 'var(--bg-surface)', textAlign: 'left' }}>
                    {v.name}
                  </th>
                  {activities.map((a) => {
                    const cell = cellMap.get(`${v.id}::${a.id}`) || {
                      volunteerId: v.id,
                      activityId: a.id,
                      score: 0,
                      compatible: true,
                    };
                    const isBest = cell.compatible && cell.score === rowMax.get(v.id);
                    return (
                      <td key={a.id}>
                        <div
                          style={{
                            padding: 6,
                            borderRadius: 8,
                            border: '1px solid var(--border-subtle)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 6,
                            ...getCellStyle(cell, isBest),
                          }}
                        >
                          <input
                            type="number"
                            min={minScore}
                            max={maxScore}
                            value={cell.score}
                            disabled={!cell.compatible}
                            onChange={(e) => {
                              const val = Number(e.target.value);
                              if (!Number.isNaN(val) && val >= minScore && val <= maxScore) {
                                updateCell(v.id, a.id, val, cell.compatible);
                              }
                            }}
                            className="input mono"
                            style={{ width: 58, padding: '4px 6px', textAlign: 'center' }}
                            aria-label={`Score for ${v.name} and ${a.name}`}
                          />
                          <button
                            type="button"
                            className="btn btn-sm"
                            style={{ padding: '4px 6px' }}
                            onClick={() => updateCell(v.id, a.id, cell.score, !cell.compatible)}
                            title={cell.compatible ? 'Mark incompatible' : 'Restore compatibility'}
                            aria-label={cell.compatible ? 'Mark incompatible' : 'Restore compatibility'}
                          >
                            {cell.compatible ? (
                              <CheckCircle2 size={14} color="var(--success)" />
                            ) : (
                              <Ban size={14} color="var(--danger)" />
                            )}
                          </button>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

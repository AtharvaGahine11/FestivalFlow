import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, CheckCircle2, Ban } from 'lucide-react';
import { motion } from 'framer-motion';
import { useFestival } from '../hooks/FestivalContext';
import { api } from '../services/api';
import { useToast } from '../components/ToastProvider';
import AllocationPanel from '../components/AllocationPanel';

export default function AllocationManagementPage() {
  const { volunteers, activities, compatibility, config, setConfig, refreshAll, runAllocation, solving, latestResult } = useFestival();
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

  const cellMap = useMemo(() => {
    const m = new Map();
    compatibility.forEach((c) => m.set(`${c.volunteerId}::${c.activityId}`, c));
    return m;
  }, [compatibility]);

  const updateCell = async (volunteerId, activityId, score, compatible) => {
    try {
      await api.updateCompatibility({ volunteerId, activityId, score, compatible });
      await refreshAll();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleGenerateAllocation = async () => {
    try {
      const saved = await api.saveConfig(localCfg);
      setConfig(saved);
      const res = await runAllocation();
      addToast(
        res.feasible
          ? `Optimal allocation ready! ${res.assignedVolunteersCount} volunteers assigned.`
          : 'Unable to satisfy all mandatory activity teams with current restrictions.',
        res.feasible ? 'success' : 'error'
      );
      navigate('/admin/results');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const minScore = localCfg.minScore ?? -10;
  const maxScore = localCfg.maxScore ?? 10;

  return (
    <div>
      <div style={{ marginBottom: 18 }}>
        <div style={{ fontSize: 11.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--accent-lime)', marginBottom: 4 }}>
          Staffing Engine
        </div>
        <h1 style={{ margin: 0, fontSize: 24 }}>Allocation Management</h1>
      </div>

      <AllocationPanel
        volunteersCount={volunteers.length}
        activitiesCount={activities.length}
        solving={solving}
        latestResult={latestResult}
        onGenerate={handleGenerateAllocation}
      />

      {/* Practical Staffing Rules */}
      <div className="card" style={{ marginBottom: 18 }}>
        <h3 className="card-title" style={{ marginBottom: 12 }}>Assignment Rules</h3>
        <div className="grid-2">
          <div>
            <label className="field-label">Activity Staffing Policy</label>
            <select
              className="select"
              value={localCfg.mandatoryPolicy}
              onChange={(e) => setLocalCfg({ ...localCfg, mandatoryPolicy: e.target.value })}
            >
              <option value="RESPECT_ACTIVITY_FLAGS">Fill Mandatory Teams First (Optional as available)</option>
              <option value="ALL_MANDATORY">Require Every Activity Team to be Staffed</option>
              <option value="ALL_OPTIONAL">Treat All Activity Teams as Flexible</option>
            </select>
          </div>
          <div>
            <label className="field-label">Max Activity Teams Per Volunteer</label>
            <input
              type="number"
              min={1}
              max={12}
              className="input"
              value={localCfg.maxSlotsPerVolunteer}
              onChange={(e) => setLocalCfg({ ...localCfg, maxSlotsPerVolunteer: Number(e.target.value) || 1 })}
            />
          </div>
        </div>
      </div>

      {/* Volunteer-Team Suitability Matrix */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Volunteer–Team Suitability Matrix</h3>
            <p className="card-subtitle">
              Rate suitability ({minScore} to {maxScore}) or toggle availability for any team pairing.
            </p>
          </div>
        </div>

        <div className="table-wrapper" tabIndex={0} role="region" aria-label="Volunteer suitability matrix">
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ position: 'sticky', left: 0, zIndex: 3, background: 'var(--bg-elevated)' }}>
                  Volunteer \ Team
                </th>
                {activities.map((a) => (
                  <th key={a.id} style={{ minWidth: 130 }}>
                    <div>{a.name}</div>
                    <div style={{ fontSize: 10.5, fontWeight: 500, color: 'var(--text-muted)' }}>
                      {a.mandatory ? 'Mandatory' : 'Optional'}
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
                    return (
                      <td key={a.id}>
                        <div
                          style={{
                            padding: 6,
                            borderRadius: 8,
                            border: `1px solid ${cell.compatible ? 'var(--border-subtle)' : 'var(--danger)'}`,
                            background: cell.compatible ? 'var(--bg-elevated)' : 'var(--danger-soft)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 6,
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
                            className="input"
                            style={{ width: 58, padding: '4px 6px', textAlign: 'center' }}
                            aria-label={`Suitability for ${v.name} and ${a.name}`}
                          />
                          <button
                            type="button"
                            className="btn btn-sm"
                            style={{ padding: '4px 6px' }}
                            onClick={() => updateCell(v.id, a.id, cell.score, !cell.compatible)}
                            title={cell.compatible ? 'Mark restricted / unavailable' : 'Allow assignment'}
                            aria-label={cell.compatible ? 'Mark restricted' : 'Allow assignment'}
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

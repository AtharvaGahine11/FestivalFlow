import React from 'react';
import { Download, Printer, Sparkles, CheckCircle2, XCircle, Users, CalendarClock, Award } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { useFestival } from '../hooks/FestivalContext';
import { useToast } from '../components/ToastProvider';
import DashboardStatCard from '../components/DashboardStatCard';
import MagneticButton from '../components/MagneticButton';

export default function ResultsPage() {
  const { latestResult, runAllocation, solving } = useFestival();
  const { addToast } = useToast();

  const exportCsv = () => {
    if (!latestResult) return;
    const headers = ['Volunteer', 'Assigned Activity Team', 'Compatibility Score', 'Requirement', 'Status'];
    const rows = latestResult.assignments.map((a) => [
      a.volunteerName,
      a.activityName,
      a.score,
      a.mandatory ? 'Mandatory' : 'Optional',
      a.status,
    ]);
    const csv = [headers, ...rows].map((r) => r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `festival-volunteer-roster-${latestResult.runId}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('Exported volunteer roster as CSV.', 'success');
  };

  const exportJson = () => {
    if (!latestResult) return;
    const practicalExport = {
      festivalName: latestResult.festivalName,
      timestamp: latestResult.timestamp,
      feasible: latestResult.feasible,
      totalCompatibilityScore: latestResult.totalScore,
      assignments: latestResult.assignments,
      availableVolunteers: latestResult.unassignedVolunteers,
      activitiesNeedingVolunteers: latestResult.unfilledSlots,
    };
    const blob = new Blob([JSON.stringify(practicalExport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `festival-volunteer-roster-${latestResult.runId}.json`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('Exported volunteer roster as JSON.', 'success');
  };

  if (!latestResult) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: 48 }}>
        <h2 style={{ marginTop: 0 }}>No Allocation Results Yet</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 18 }}>
          Generate the optimal volunteer-to-activity team roster to view assignments and coverage.
        </p>
        <MagneticButton className="btn btn-primary" onClick={runAllocation} disabled={solving}>
          <Sparkles size={15} /> {solving ? 'Generating...' : 'Generate Optimal Allocation'}
        </MagneticButton>
      </div>
    );
  }

  const chartData = latestResult.assignments.map((a) => ({
    team: a.activityName.split(' ')[0],
    score: a.score,
  }));

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 18 }}>
        <div>
          <div style={{ fontSize: 11.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--accent-lime)', marginBottom: 4 }}>
            Finalized Roster
          </div>
          <h1 style={{ margin: 0, fontSize: 24 }}>Allocation Results</h1>
        </div>

        <div className="no-print" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button type="button" className="btn btn-sm" onClick={exportCsv}>
            <Download size={14} /> Export CSV
          </button>
          <button type="button" className="btn btn-sm" onClick={exportJson}>
            <Download size={14} /> Export JSON
          </button>
          <button type="button" className="btn btn-sm" onClick={() => window.print()}>
            <Printer size={14} /> Print Roster
          </button>
          <MagneticButton className="btn btn-sm btn-primary" onClick={runAllocation} disabled={solving}>
            <Sparkles size={14} /> Re-Generate
          </MagneticButton>
        </div>
      </div>

      <div className="stats-grid">
        <DashboardStatCard
          label="Assigned Volunteers"
          value={latestResult.assignedVolunteersCount}
          suffix={` / ${latestResult.totalVolunteers}`}
          icon={CheckCircle2}
          accentColor="#10b981"
        />
        <DashboardStatCard
          label="Team Coverage"
          value={latestResult.filledSlotsCount}
          suffix={` / ${latestResult.totalSlots}`}
          icon={CalendarClock}
          accentColor="#8b5cf6"
        />
        <DashboardStatCard
          label="Overall Fit Score"
          value={latestResult.feasible ? latestResult.totalScore : '—'}
          icon={Award}
          accentColor="#c4ff3e"
        />
        <DashboardStatCard
          label="Available Reserve"
          value={latestResult.unassignedVolunteersCount}
          icon={Users}
          accentColor="#38bdf8"
        />
      </div>

      {/* Status banner */}
      <div
        className="card"
        style={{
          marginBottom: 18,
          padding: '14px 18px',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          borderColor: latestResult.feasible ? 'rgba(16, 185, 129, 0.35)' : 'var(--danger)',
        }}
      >
        {latestResult.feasible ? <CheckCircle2 size={18} color="var(--success)" /> : <XCircle size={18} color="var(--danger)" />}
        <span style={{ fontSize: 13.5 }}>
          {latestResult.feasible
            ? 'All mandatory activity teams are staffed with optimal volunteer compatibility.'
            : 'Some mandatory activity teams could not be staffed under the current restrictions.'}
        </span>
      </div>

      <div className="grid-2" style={{ marginBottom: 18 }}>
        {/* Roster Table */}
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Assigned Volunteer Roster</h3>
              <p className="card-subtitle">Volunteer-to-team placements</p>
            </div>
          </div>
          <div className="table-wrapper" tabIndex={0} role="region" aria-label="Assigned volunteer roster">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Volunteer</th>
                  <th>Activity Team</th>
                  <th>Fit</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {latestResult.assignments.map((a, idx) => (
                  <tr key={idx}>
                    <td><strong>{a.volunteerName}</strong></td>
                    <td>{a.activityName}</td>
                    <td style={{ fontWeight: 600, color: 'var(--accent-lime)' }}>{a.score}/10</td>
                    <td><span className="badge badge-green">Assigned</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Team Fit Chart */}
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Team Compatibility Fit</h3>
              <p className="card-subtitle">Suitability score per staffed team</p>
            </div>
          </div>
          <div style={{ height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                <XAxis dataKey="team" stroke="var(--text-secondary)" fontSize={11.5} />
                <YAxis domain={[0, 10]} stroke="var(--text-secondary)" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border-strong)',
                    borderRadius: 10,
                  }}
                />
                <Bar dataKey="score" name="Fit Score" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Volunteers Remaining Available</h3>
              <p className="card-subtitle">Ready for backup or ad-hoc duties</p>
            </div>
            <Users size={16} color="var(--text-secondary)" />
          </div>
          {latestResult.unassignedVolunteers.length === 0 ? (
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-secondary)' }}>
              All registered volunteers have been assigned to a team.
            </p>
          ) : (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {latestResult.unassignedVolunteers.map((name) => (
                <span key={name} className="badge badge-blue" style={{ padding: '6px 12px' }}>
                  {name}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Activities Still Needing Volunteers</h3>
              <p className="card-subtitle">Open slots without an assigned volunteer</p>
            </div>
            <CalendarClock size={16} color="var(--text-secondary)" />
          </div>
          {latestResult.unfilledSlots.length === 0 ? (
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--success)' }}>
              Every activity team has a volunteer assigned!
            </p>
          ) : (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {latestResult.unfilledSlots.map((name) => (
                <span key={name} className="badge badge-amber" style={{ padding: '6px 12px' }}>
                  {name}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

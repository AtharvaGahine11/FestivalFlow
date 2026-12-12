import React, { useState } from 'react';
import { Clock } from 'lucide-react';
import { useFestival } from '../hooks/FestivalContext';
import { api } from '../services/api';
import { useToast } from '../components/ToastProvider';

const SHIFT_OPTIONS = [
  'Full Day',
  'Morning & Afternoon',
  'Afternoon & Evening',
  'Morning Only',
  'Unavailable',
];

export default function AvailabilityPage() {
  const { volunteers, refreshAll } = useFestival();
  const { addToast } = useToast();
  const [filterShift, setFilterShift] = useState('ALL');

  const updateVolunteerField = async (vol, patch) => {
    try {
      await api.updateVolunteer(vol.id, { ...vol, ...patch });
      addToast(`Updated ${vol.name}'s availability`, 'success');
      await refreshAll();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const filtered = volunteers.filter((v) =>
    filterShift === 'ALL' ? true : v.availability === filterShift
  );

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 16 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22 }}>Volunteer Availability</h1>
          <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--text-secondary)' }}>
            Track shift availability and active status for every registered volunteer.
          </p>
        </div>
        <select className="select" style={{ width: 210 }} value={filterShift} onChange={(e) => setFilterShift(e.target.value)}>
          <option value="ALL">All Shifts</option>
          {SHIFT_OPTIONS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Full Day Available</div>
          <div className="stat-value" style={{ color: 'var(--success)' }}>
            {volunteers.filter((v) => v.availability === 'Full Day').length}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Partial Shift</div>
          <div className="stat-value" style={{ color: 'var(--accent)' }}>
            {volunteers.filter((v) => v.availability !== 'Full Day' && v.availability !== 'Unavailable').length}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Unavailable / On Leave</div>
          <div className="stat-value" style={{ color: 'var(--warning)' }}>
            {volunteers.filter((v) => v.availability === 'Unavailable' || v.volunteerStatus === 'On Leave').length}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="table-wrapper" tabIndex={0} role="region" aria-label="Volunteer availability table">
          <table className="data-table">
            <thead>
              <tr>
                <th>Volunteer</th>
                <th>Preferred Activity</th>
                <th>Shift Availability</th>
                <th>Volunteer Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((v) => (
                <tr key={v.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Clock size={14} color="var(--accent)" />
                      <strong>{v.name}</strong>
                    </div>
                  </td>
                  <td style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                    {(v.preferredActivities || []).join(', ') || 'No preference'}
                  </td>
                  <td>
                    <select
                      className="select"
                      style={{ width: 200 }}
                      value={v.availability || 'Full Day'}
                      onChange={(e) => updateVolunteerField(v, { availability: e.target.value })}
                    >
                      {SHIFT_OPTIONS.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <select
                      className="select"
                      style={{ width: 140 }}
                      value={v.volunteerStatus || 'Active'}
                      onChange={(e) => updateVolunteerField(v, { volunteerStatus: e.target.value })}
                    >
                      <option value="Active">Active</option>
                      <option value="On Leave">On Leave</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

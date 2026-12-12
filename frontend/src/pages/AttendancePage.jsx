import React, { useMemo, useState } from 'react';
import { CheckCircle2, Clock, XCircle, QrCode } from 'lucide-react';
import { useFestival } from '../hooks/FestivalContext';
import { api } from '../services/api';
import { useToast } from '../components/ToastProvider';

export default function AttendancePage() {
  const { volunteers, latestResult, refreshAll } = useFestival();
  const { addToast } = useToast();
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [qrToken, setQrToken] = useState('');
  const [scanAction, setScanAction] = useState('CHECK_IN');

  const assignedMap = useMemo(() => {
    const m = new Map();
    if (latestResult?.assignments) {
      latestResult.assignments.forEach((a) => m.set(a.volunteerId, a.activityName));
    }
    return m;
  }, [latestResult]);

  const setAttendance = async (vol, status) => {
    try {
      await api.manualAttendance({ volunteerId: vol.id, status, notes: 'Manual organizer check' });
      addToast(`${vol.name} marked as ${status}`, 'success');
      await refreshAll();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleQrScan = async (e) => {
    e.preventDefault();
    if (!qrToken.trim()) return;
    try {
      await api.scanQr(qrToken.trim(), scanAction);
      addToast(`QR ${scanAction === 'CHECK_IN' ? 'Check-In' : 'Check-Out'} verified!`, 'success');
      setQrToken('');
      await refreshAll();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const presentCount = volunteers.filter((v) => v.attendanceStatus === 'Present').length;
  const pendingCount = volunteers.filter((v) => v.attendanceStatus === 'Pending').length;
  const absentCount = volunteers.filter((v) => v.attendanceStatus === 'Absent').length;

  const filtered = volunteers.filter((v) =>
    statusFilter === 'ALL' ? true : (v.attendanceStatus || 'Present') === statusFilter
  );

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 16 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 24 }}>QR &amp; Manual Attendance</h1>
          <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--text-secondary)' }}>
            Verify opaque QR tokens or mark attendance manually with duplicate-scan protection.
          </p>
        </div>
        <select className="select" style={{ width: 180 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="ALL">All Attendance</option>
          <option value="Present">Present</option>
          <option value="Pending">Pending</option>
          <option value="Absent">Absent</option>
        </select>
      </div>

      {/* QR Scanner Input */}
      <form onSubmit={handleQrScan} className="card" style={{ marginBottom: 18, display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'flex-end' }}>
        <div style={{ flex: '1 1 260px' }}>
          <label className="field-label">Scan / Paste Volunteer QR Token (FF-QR-...)</label>
          <input type="text" className="input mono" value={qrToken} onChange={(e) => setQrToken(e.target.value)} placeholder="FF-QR-..." />
        </div>
        <div style={{ width: 160 }}>
          <label className="field-label">Action</label>
          <select className="select" value={scanAction} onChange={(e) => setScanAction(e.target.value)}>
            <option value="CHECK_IN">Check In</option>
            <option value="CHECK_OUT">Check Out</option>
          </select>
        </div>
        <button type="submit" className="btn btn-primary"><QrCode size={14} /> Verify QR</button>
      </form>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Present</div>
          <div className="stat-value" style={{ color: 'var(--success)' }}>{presentCount}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Pending Check-In</div>
          <div className="stat-value" style={{ color: 'var(--warning)' }}>{pendingCount}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Absent</div>
          <div className="stat-value" style={{ color: 'var(--danger)' }}>{absentCount}</div>
        </div>
      </div>

      <div className="card">
        <div className="table-wrapper" tabIndex={0} role="region" aria-label="Volunteer attendance table">
          <table className="data-table">
            <thead>
              <tr>
                <th>Volunteer</th>
                <th>Assigned Activity Team</th>
                <th>Current Status</th>
                <th>Manual Fallback</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((v) => {
                const current = v.attendanceStatus || 'Present';
                return (
                  <tr key={v.id}>
                    <td>
                      <strong>{v.name}</strong>
                      <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>{v.email || v.id}</div>
                    </td>
                    <td>{assignedMap.get(v.id) || <span style={{ color: 'var(--text-muted)' }}>Unassigned</span>}</td>
                    <td>
                      <span className={`badge ${current === 'Present' ? 'badge-green' : current === 'Absent' ? 'badge-red' : 'badge-amber'}`}>
                        {current}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button type="button" className={`btn btn-sm ${current === 'Present' ? 'btn-success' : ''}`} onClick={() => setAttendance(v, 'Present')}>
                          <CheckCircle2 size={13} /> Present
                        </button>
                        <button type="button" className={`btn btn-sm ${current === 'Pending' ? 'btn-primary' : ''}`} onClick={() => setAttendance(v, 'Pending')}>
                          <Clock size={13} /> Pending
                        </button>
                        <button type="button" className={`btn btn-sm ${current === 'Absent' ? 'btn-danger' : ''}`} onClick={() => setAttendance(v, 'Absent')}>
                          <XCircle size={13} /> Absent
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

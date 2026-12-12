import React, { useEffect, useState } from 'react';
import { Clock, Check, X } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../hooks/AuthContext';
import { useToast } from '../components/ToastProvider';

export default function ShiftsPage() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [shifts, setShifts] = useState([]);
  const [requests, setRequests] = useState([]);

  const canReview = user?.role === 'ROLE_ADMIN' || user?.role === 'ROLE_TEAM_LEADER';

  const load = () => {
    api.getShifts().then(setShifts).catch(() => {});
    api.getShiftRequests().then(setRequests).catch(() => {});
  };
  useEffect(() => { load(); }, []);

  const handleReview = async (id, status) => {
    try {
      await api.reviewShiftRequest(id, status);
      addToast(`Shift request ${status}`, 'success');
      load();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <div>
      <div style={{ marginBottom: 18 }}>
        <h1 style={{ margin: 0, fontSize: 24 }}>Shift Scheduling &amp; Swap Requests</h1>
        <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--text-secondary)' }}>
          Manage morning, afternoon, and evening festival shifts and review swap requests.
        </p>
      </div>

      <div className="grid-3" style={{ marginBottom: 20 }}>
        {shifts.map((s) => (
          <div key={s.id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span className="badge badge-blue">{s.shiftType}</span>
              <span className="mono" style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{s.shiftDate}</span>
            </div>
            <h3 style={{ margin: '0 0 6px', fontSize: 16 }}>{s.title}</h3>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Clock size={13} color="var(--accent)" /> {s.startTime} – {s.endTime} • Cap: {s.capacity}
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        <h3 className="card-title" style={{ marginBottom: 12 }}>Shift Swap &amp; Change Requests</h3>
        {requests.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', fontSize: 13.5, margin: 0 }}>No pending shift requests.</p>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Shift</th>
                  <th>Volunteer</th>
                  <th>Type</th>
                  <th>Reason</th>
                  <th>Status</th>
                  {canReview && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {requests.map((r) => (
                  <tr key={r.id}>
                    <td className="mono">{r.shiftId}</td>
                    <td className="mono">{r.volunteerId}</td>
                    <td>{r.requestType}</td>
                    <td>{r.reason}</td>
                    <td><span className={`badge ${r.status === 'Approved' ? 'badge-green' : r.status === 'Rejected' ? 'badge-red' : 'badge-amber'}`}>{r.status}</span></td>
                    {canReview && (
                      <td>
                        {r.status === 'Pending' && (
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button type="button" className="btn btn-sm btn-success" onClick={() => handleReview(r.id, 'Approved')}><Check size={13} /></button>
                            <button type="button" className="btn btn-sm btn-danger" onClick={() => handleReview(r.id, 'Rejected')}><X size={13} /></button>
                          </div>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

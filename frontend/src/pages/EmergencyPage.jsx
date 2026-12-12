import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, UserPlus } from 'lucide-react';
import { api } from '../services/api';
import { useFestival } from '../hooks/FestivalContext';
import { useToast } from '../components/ToastProvider';

export default function EmergencyPage() {
  const { volunteers, activities, refreshAll } = useFestival();
  const { addToast } = useToast();

  const [requests, setRequests] = useState([]);
  const [volunteerId, setVolunteerId] = useState('');
  const [activityId, setActivityId] = useState('');
  const [reason, setReason] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [selectedReq, setSelectedReq] = useState(null);

  const load = () => api.getEmergencyRequests().then(setRequests).catch(() => {});
  useEffect(() => { load(); }, []);

  const handleRequest = async (e) => {
    e.preventDefault();
    try {
      await api.createEmergency({ volunteerId, activityId, reason });
      addToast('Emergency replacement request logged.', 'success');
      setReason('');
      load();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const loadSuggestions = async (req) => {
    setSelectedReq(req);
    try {
      const list = await api.suggestReplacements(req.activityId, req.affectedVolunteerId);
      setSuggestions(list);
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const approve = async (reqId, replacementVolunteerId) => {
    try {
      await api.approveEmergency(reqId, replacementVolunteerId);
      addToast('Replacement approved & roster recomputed!', 'success');
      setSelectedReq(null);
      setSuggestions([]);
      load();
      refreshAll();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const volName = (id) => volunteers.find((v) => v.id === id)?.name || id;
  const actName = (id) => activities.find((a) => a.id === id)?.name || id;

  return (
    <div>
      <div style={{ marginBottom: 18 }}>
        <div style={{ fontSize: 11.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--danger)', marginBottom: 4 }}>
          Rapid Response
        </div>
        <h1 style={{ margin: 0, fontSize: 24 }}>Emergency Replacement System</h1>
      </div>

      <form onSubmit={handleRequest} className="card" style={{ marginBottom: 18, display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'flex-end' }}>
        <div style={{ width: 190 }}>
          <label className="field-label">Unavailable Volunteer *</label>
          <select className="select" required value={volunteerId} onChange={(e) => setVolunteerId(e.target.value)}>
            <option value="">Select volunteer...</option>
            {volunteers.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
          </select>
        </div>
        <div style={{ width: 200 }}>
          <label className="field-label">Affected Activity *</label>
          <select className="select" required value={activityId} onChange={(e) => setActivityId(e.target.value)}>
            <option value="">Select activity...</option>
            {activities.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
        </div>
        <div style={{ flex: '1 1 220px' }}>
          <label className="field-label">Reason *</label>
          <input type="text" className="input" required value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Medical emergency / transit delay" />
        </div>
        <button type="submit" className="btn btn-danger"><AlertTriangle size={14} /> Request Replacement</button>
      </form>

      <div className="grid-2">
        <div className="card">
          <h3 className="card-title" style={{ marginBottom: 12 }}>Emergency Requests</h3>
          {requests.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: 13.5, margin: 0 }}>No emergency requests recorded.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {requests.map((r) => (
                <div key={r.id} style={{ padding: 12, borderRadius: 10, background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <strong>{volName(r.affectedVolunteerId)} → {actName(r.activityId)}</strong>
                    <span className={`badge ${r.status === 'Approved' ? 'badge-green' : 'badge-red'}`}>{r.status}</span>
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginBottom: 8 }}>{r.reason}</div>
                  {r.status === 'Pending' && (
                    <button type="button" className="btn btn-sm btn-primary" onClick={() => loadSuggestions(r)}>
                      Find Ranked Replacements
                    </button>
                  )}
                  {r.status === 'Approved' && (
                    <div style={{ fontSize: 12, color: 'var(--success)' }}>
                      Replaced by {volName(r.replacementVolunteerId)} (Approved by {r.approvedBy})
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h3 className="card-title" style={{ marginBottom: 12 }}>Ranked Replacement Candidates</h3>
          {!selectedReq ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: 13.5, margin: 0 }}>
              Select a pending request to rank available compatible replacements.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {suggestions.map((c) => (
                <div key={c.volunteerId} style={{ padding: 10, borderRadius: 8, background: 'var(--bg-elevated)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <strong>{c.volunteerName}</strong>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                      Fit: {c.compatibilityScore}/10 • {c.availability} • {c.currentlyAssigned ? 'Currently Assigned' : 'Available'}
                    </div>
                  </div>
                  <button type="button" className="btn btn-sm btn-success" onClick={() => approve(selectedReq.id, c.volunteerId)}>
                    <CheckCircle2 size={13} /> Approve
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

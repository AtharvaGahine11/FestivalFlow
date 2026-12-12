import React, { useState } from 'react';
import { RotateCcw, Plus } from 'lucide-react';
import { useFestival } from '../hooks/FestivalContext';
import { api } from '../services/api';
import { useToast } from '../components/ToastProvider';

export default function SettingsPage() {
  const { festival, resetDemoData, refreshAll } = useFestival();
  const { addToast } = useToast();

  const [newFest, setNewFest] = useState({ name: '', theme: '', date: '', location: '', description: '' });
  const [resetting, setResetting] = useState(false);

  const handleCreateFestival = async (e) => {
    e.preventDefault();
    try {
      await api.createFestival(newFest);
      addToast(`Created active festival: ${newFest.name}`, 'success');
      setNewFest({ name: '', theme: '', date: '', location: '', description: '' });
      await refreshAll();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleResetDemo = async () => {
    setResetting(true);
    try {
      await resetDemoData();
      addToast('Festival roster and teams reset to default demo data.', 'success');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setResetting(false);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: 18 }}>
        <h1 style={{ margin: 0, fontSize: 22 }}>Settings</h1>
        <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--text-secondary)' }}>
          Manage festival event details and workspace data.
        </p>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3 className="card-title" style={{ marginBottom: 12 }}>Active Festival Event</h3>
          {festival ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13.5 }}>
              <div><strong>Name:</strong> {festival.name}</div>
              <div><strong>Theme:</strong> {festival.theme || '—'}</div>
              <div><strong>Date:</strong> {festival.date || '—'}</div>
              <div><strong>Location:</strong> {festival.location || '—'}</div>
              <div style={{ color: 'var(--text-secondary)' }}>{festival.description}</div>
            </div>
          ) : (
            <p style={{ color: 'var(--text-secondary)' }}>No active festival loaded.</p>
          )}

          <div style={{ marginTop: 18, paddingTop: 14, borderTop: '1px solid var(--border-subtle)' }}>
            <button type="button" className="btn" onClick={handleResetDemo} disabled={resetting}>
              <RotateCcw size={14} /> {resetting ? 'Resetting...' : 'Reset Demo Festival Data'}
            </button>
          </div>
        </div>

        <div className="card">
          <h3 className="card-title" style={{ marginBottom: 12 }}>Switch / Create New Festival</h3>
          <form onSubmit={handleCreateFestival} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div>
              <label className="field-label">Festival Name *</label>
              <input type="text" className="input" required value={newFest.name} onChange={(e) => setNewFest({ ...newFest, name: e.target.value })} />
            </div>
            <div className="grid-2">
              <div>
                <label className="field-label">Date</label>
                <input type="date" className="input" value={newFest.date} onChange={(e) => setNewFest({ ...newFest, date: e.target.value })} />
              </div>
              <div>
                <label className="field-label">Location</label>
                <input type="text" className="input" value={newFest.location} onChange={(e) => setNewFest({ ...newFest, location: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="field-label">Theme</label>
              <input type="text" className="input" value={newFest.theme} onChange={(e) => setNewFest({ ...newFest, theme: e.target.value })} />
            </div>
            <div>
              <label className="field-label">Description</label>
              <textarea className="textarea" rows={2} value={newFest.description} onChange={(e) => setNewFest({ ...newFest, description: e.target.value })} />
            </div>
            <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start', marginTop: 4 }}>
              <Plus size={14} /> Create &amp; Activate Festival
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

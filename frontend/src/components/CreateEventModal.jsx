import React, { useState } from 'react';
import { CalendarPlus, X } from 'lucide-react';
import { useFestival } from '../hooks/FestivalContext';
import { useToast } from './ToastProvider';

export default function CreateEventModal({ open, onClose, onCreated }) {
  const { createEvent } = useFestival();
  const { addToast } = useToast();
  const [form, setForm] = useState({
    name: '',
    date: '',
    location: '',
    theme: '',
    description: '',
  });
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      const created = await createEvent(form);
      addToast(`Event "${created.name}" created and set active! Now invite volunteers or add teams.`, 'success');
      setForm({ name: '', date: '', location: '', theme: '', description: '' });
      onClose?.();
      onCreated?.(created);
    } catch (err) {
      addToast(err.message || 'Failed to create event', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 90,
        background: 'rgba(6, 7, 11, 0.78)',
        backdropFilter: 'blur(8px)',
        display: 'grid',
        placeItems: 'center',
        padding: 16,
      }}
      onClick={onClose}
    >
      <div
        className="card"
        style={{
          width: 'min(520px, 100%)',
          padding: 24,
          borderColor: 'rgba(139, 92, 246, 0.45)',
          boxShadow: '0 24px 64px rgba(0,0,0,0.72)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: 'rgba(139, 92, 246, 0.16)',
                border: '1px solid rgba(139, 92, 246, 0.4)',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <CalendarPlus size={18} color="#a78bfa" />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: 18 }}>Create New Festival Event</h3>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                Start a fresh event workspace for volunteers, teams, activities &amp; allocation.
              </div>
            </div>
          </div>
          <button type="button" className="btn btn-sm" onClick={onClose} aria-label="Close modal">
            <X size={14} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 12 }}>
          <div>
            <label className="field-label">Event / Festival Name *</label>
            <input
              type="text"
              className="input"
              required
              placeholder="e.g. Sunburn Campus Night 2027"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>

          <div className="grid-2" style={{ gap: 10 }}>
            <div>
              <label className="field-label">Event Date</label>
              <input
                type="date"
                className="input"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </div>
            <div>
              <label className="field-label">Location / Venue</label>
              <input
                type="text"
                className="input"
                placeholder="e.g. Main Open Air Stage"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="field-label">Theme / Category</label>
            <input
              type="text"
              className="input"
              placeholder="e.g. Music, Tech & Cultural Night"
              value={form.theme}
              onChange={(e) => setForm({ ...form, theme: e.target.value })}
            />
          </div>

          <div>
            <label className="field-label">Description</label>
            <textarea
              className="textarea"
              rows={2}
              placeholder="Brief overview of the event and staffing goals..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 6 }}>
            <button type="button" className="btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <CalendarPlus size={15} /> {saving ? 'Creating...' : 'Create Event & Invite Volunteers'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

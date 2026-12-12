import React, { useMemo, useRef, useState } from 'react';
import { Plus, Search, CalendarClock, CheckCircle2, AlertCircle, Users } from 'lucide-react';
import { useFestival } from '../hooks/FestivalContext';
import { api } from '../services/api';
import { useToast } from '../components/ToastProvider';
import ConfirmDialog from '../components/ConfirmDialog';
import ActivityCard from '../components/ActivityCard';
import DashboardStatCard from '../components/DashboardStatCard';
import MagneticButton from '../components/MagneticButton';

const emptyForm = {
  id: '',
  name: '',
  description: '',
  skillsText: '',
  priority: 5,
  mandatory: true,
  timeSlot: '09:00 - 17:00',
  location: 'Main Campus',
};

export default function ActivitiesPage() {
  const { activities, volunteers, latestResult, refreshAll } = useFestival();
  const { addToast } = useToast();

  const [search, setSearch] = useState('');
  const [policyFilter, setPolicyFilter] = useState('ALL');
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const formDialogRef = useRef(null);

  const teamAssignmentMap = useMemo(() => {
    const m = new Map();
    if (latestResult?.assignments) {
      latestResult.assignments.forEach((a) => m.set(a.activityId, a));
    }
    return m;
  }, [latestResult]);

  const filtered = activities.filter((a) => {
    const matchesSearch =
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      (a.description || '').toLowerCase().includes(search.toLowerCase());
    const matchesPolicy =
      policyFilter === 'ALL' ||
      (policyFilter === 'MANDATORY' && a.mandatory) ||
      (policyFilter === 'OPTIONAL' && !a.mandatory);
    return matchesSearch && matchesPolicy;
  });

  const staffedCount = latestResult ? latestResult.filledSlotsCount : 0;
  const openTeamsCount = activities.length - staffedCount;
  const availableVolsCount = volunteers.length - (latestResult ? latestResult.assignedVolunteersCount : 0);

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm);
    formDialogRef.current?.showModal();
  };

  const openEdit = (a) => {
    setEditingId(a.id);
    setForm({
      id: a.id,
      name: a.name,
      description: a.description || '',
      skillsText: (a.requiredSkills || []).join(', '),
      priority: a.priority || 5,
      mandatory: Boolean(a.mandatory),
      timeSlot: a.timeSlot || '',
      location: a.location || '',
    });
    formDialogRef.current?.showModal();
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = {
      id: editingId || form.id.trim() || undefined,
      name: form.name.trim(),
      description: form.description.trim(),
      requiredSkills: form.skillsText.split(',').map((s) => s.trim()).filter(Boolean),
      priority: Number(form.priority) || 1,
      mandatory: Boolean(form.mandatory),
      timeSlot: form.timeSlot.trim(),
      location: form.location.trim(),
    };
    try {
      if (editingId) {
        await api.updateActivity(editingId, payload);
        addToast(`Updated team ${payload.name}`, 'success');
      } else {
        await api.addActivity(payload);
        addToast(`Created activity team ${payload.name}`, 'success');
      }
      formDialogRef.current?.close();
      await refreshAll();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const toggleMandatory = async (a) => {
    try {
      await api.updateActivity(a.id, { ...a, mandatory: !a.mandatory });
      addToast(`${a.name} marked as ${!a.mandatory ? 'Mandatory' : 'Optional'}`, 'info');
      await refreshAll();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.deleteActivity(deleteTarget.id);
      addToast(`Deleted activity team ${deleteTarget.name}`, 'success');
      setDeleteTarget(null);
      await refreshAll();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 18 }}>
        <div>
          <div style={{ fontSize: 11.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--accent-lime)', marginBottom: 4 }}>
            Festival Operations
          </div>
          <h1 style={{ margin: 0, fontSize: 24 }}>Activity Teams</h1>
        </div>
        <MagneticButton className="btn btn-primary" onClick={openAdd}>
          <Plus size={15} /> Create Activity Team
        </MagneticButton>
      </div>

      <div className="stats-grid">
        <DashboardStatCard label="Total Teams" value={activities.length} icon={CalendarClock} accentColor="#8b5cf6" />
        <DashboardStatCard label="Staffed Teams" value={staffedCount} icon={CheckCircle2} accentColor="#10b981" />
        <DashboardStatCard label="Open Teams" value={openTeamsCount} icon={AlertCircle} accentColor="#f59e0b" />
        <DashboardStatCard label="Available Volunteers" value={availableVolsCount} icon={Users} accentColor="#38bdf8" />
      </div>

      <div className="card" style={{ marginBottom: 18, padding: 16 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ position: 'relative', flex: '1 1 240px' }}>
            <Search size={15} style={{ position: 'absolute', left: 10, top: 11, color: 'var(--text-muted)' }} />
            <input
              type="search"
              className="input"
              style={{ paddingLeft: 32 }}
              placeholder="Search activity teams..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select className="select" style={{ width: 180 }} value={policyFilter} onChange={(e) => setPolicyFilter(e.target.value)}>
            <option value="ALL">All Requirements</option>
            <option value="MANDATORY">Mandatory Teams</option>
            <option value="OPTIONAL">Optional Teams</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40, color: 'var(--text-secondary)' }}>
          No activity teams match your search.
        </div>
      ) : (
        <div className="grid-3">
          {filtered.map((a, idx) => (
            <ActivityCard
              key={a.id}
              activity={a}
              assignment={teamAssignmentMap.get(a.id)}
              index={idx}
              onToggleMandatory={toggleMandatory}
              onEdit={openEdit}
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      )}

      <dialog ref={formDialogRef} className="app-dialog" aria-labelledby="act-form-title">
        <h1 id="act-form-title" style={{ margin: '0 0 14px', fontSize: 18 }}>
          {editingId ? 'Edit Activity Team' : 'Create Activity Team'}
        </h1>
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <label className="field-label">Team / Activity Name *</label>
            <input type="text" className="input" required autoFocus value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="field-label">Description</label>
            <textarea className="textarea" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div>
            <label className="field-label">Required Skills (comma-separated)</label>
            <input type="text" className="input" value={form.skillsText} onChange={(e) => setForm({ ...form, skillsText: e.target.value })} />
          </div>
          <div className="grid-2">
            <div>
              <label className="field-label">Priority (1-10)</label>
              <input type="number" min={1} max={10} className="input" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} />
            </div>
            <div>
              <label className="field-label">Requirement</label>
              <select className="select" value={form.mandatory ? 'true' : 'false'} onChange={(e) => setForm({ ...form, mandatory: e.target.value === 'true' })}>
                <option value="true">Mandatory</option>
                <option value="false">Optional</option>
              </select>
            </div>
          </div>
          <div className="grid-2">
            <div>
              <label className="field-label">Time Slot</label>
              <input type="text" className="input" value={form.timeSlot} onChange={(e) => setForm({ ...form, timeSlot: e.target.value })} />
            </div>
            <div>
              <label className="field-label">Location</label>
              <input type="text" className="input" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
            <button type="button" className="btn" onClick={() => formDialogRef.current?.close()}>Cancel</button>
            <button type="submit" className="btn btn-primary">{editingId ? 'Save Changes' : 'Create Team'}</button>
          </div>
        </form>
      </dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Activity Team?"
        message={`Remove "${deleteTarget?.name}" from the festival teams?`}
        confirmLabel="Delete"
        danger
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

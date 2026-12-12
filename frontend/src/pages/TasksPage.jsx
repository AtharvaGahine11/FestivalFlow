import React, { useEffect, useState } from 'react';
import { Plus, CheckCircle2 } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../hooks/AuthContext';
import { useFestival } from '../hooks/FestivalContext';
import { useToast } from '../components/ToastProvider';

export default function TasksPage({ myTasksOnly = false }) {
  const { user } = useAuth();
  const { volunteers } = useFestival();
  const { addToast } = useToast();
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [assigneeId, setAssigneeId] = useState('');

  const canCreate = user?.role === 'ROLE_ADMIN' || user?.role === 'ROLE_TEAM_LEADER';

  const load = () => {
    const volId = myTasksOnly && volunteers[0] ? volunteers[0].id : undefined;
    api.getTasks(volId).then(setTasks).catch(() => {});
  };
  useEffect(() => { load(); }, [myTasksOnly, volunteers.length]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.createTask({
        title,
        description: desc,
        priority,
        deadline: '2026-12-18 18:00',
        assigneeIds: assigneeId ? [assigneeId] : [],
      });
      addToast(`Created task: ${title}`, 'success');
      setTitle('');
      setDesc('');
      load();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.updateTaskStatus(id, status, status === 'Submitted' ? 'Completed on-site' : undefined);
      addToast(`Task updated to ${status}`, 'success');
      load();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <div>
      <div style={{ marginBottom: 18 }}>
        <h1 style={{ margin: 0, fontSize: 24 }}>{myTasksOnly ? 'My Assigned Tasks' : 'Task Management'}</h1>
        <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--text-secondary)' }}>
          Track operational checklists, deadlines, and completion submissions.
        </p>
      </div>

      {canCreate && !myTasksOnly && (
        <form onSubmit={handleCreate} className="card" style={{ marginBottom: 18, display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'flex-end' }}>
          <div style={{ flex: '1 1 220px' }}>
            <label className="field-label">Task Title *</label>
            <input type="text" className="input" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Check Stage Monitors" />
          </div>
          <div style={{ flex: '2 1 240px' }}>
            <label className="field-label">Description</label>
            <input type="text" className="input" value={desc} onChange={(e) => setDesc(e.target.value)} />
          </div>
          <div style={{ width: 130 }}>
            <label className="field-label">Priority</label>
            <select className="select" value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
          <div style={{ width: 170 }}>
            <label className="field-label">Assign Volunteer</label>
            <select className="select" value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)}>
              <option value="">Unassigned</option>
              {volunteers.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
            </select>
          </div>
          <button type="submit" className="btn btn-primary"><Plus size={14} /> Create Task</button>
        </form>
      )}

      <div className="grid-2">
        {tasks.map((t) => (
          <div key={t.id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span className={`badge ${t.priority === 'High' ? 'badge-red' : 'badge-blue'}`}>{t.priority}</span>
              <span className={`badge ${t.status === 'Completed' ? 'badge-green' : t.status === 'Submitted' ? 'badge-lime' : 'badge-amber'}`}>{t.status}</span>
            </div>
            <h3 style={{ margin: '0 0 6px', fontSize: 16 }}>{t.title}</h3>
            <p style={{ margin: '0 0 12px', fontSize: 13, color: 'var(--text-secondary)' }}>{t.description}</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {t.status === 'Pending' && (
                <button type="button" className="btn btn-sm" onClick={() => updateStatus(t.id, 'In Progress')}>Start Task</button>
              )}
              {(t.status === 'Pending' || t.status === 'In Progress') && (
                <button type="button" className="btn btn-sm btn-primary" onClick={() => updateStatus(t.id, 'Submitted')}>Submit Proof</button>
              )}
              {canCreate && t.status !== 'Completed' && (
                <button type="button" className="btn btn-sm btn-success" onClick={() => updateStatus(t.id, 'Completed')}>
                  <CheckCircle2 size={13} /> Mark Completed
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

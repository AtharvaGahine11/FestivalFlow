import React, { useEffect, useState } from 'react';
import { Plus, Shield, Users } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../hooks/AuthContext';
import { useFestival } from '../hooks/FestivalContext';
import { useToast } from '../components/ToastProvider';

export default function TeamsPage({ myTeamOnly = false }) {
  const { user } = useAuth();
  const { volunteers } = useFestival();
  const { addToast } = useToast();
  const [teams, setTeams] = useState([]);
  const [name, setName] = useState('');
  const [dept, setDept] = useState('Operations');
  const [desc, setDesc] = useState('');

  const load = () => api.getTeams(myTeamOnly).then(setTeams).catch(() => {});
  useEffect(() => { load(); }, [myTeamOnly]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.createTeam({ name, department: dept, description: desc });
      addToast(`Created team ${name}`, 'success');
      setName('');
      setDesc('');
      load();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const volName = (id) => volunteers.find((v) => v.id === id)?.name || id;

  return (
    <div>
      <div style={{ marginBottom: 18 }}>
        <h1 style={{ margin: 0, fontSize: 24 }}>{myTeamOnly ? 'My Assigned Team' : 'Teams & Departments'}</h1>
        <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--text-secondary)' }}>
          {myTeamOnly ? 'Scoped directory for your assigned festival department.' : 'Organize volunteer squads and assign team leaders.'}
        </p>
      </div>

      {user?.role === 'ROLE_ADMIN' && !myTeamOnly && (
        <form onSubmit={handleCreate} className="card" style={{ marginBottom: 18, display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'flex-end' }}>
          <div style={{ flex: '1 1 200px' }}>
            <label className="field-label">Team Name *</label>
            <input type="text" className="input" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Backstage Security" />
          </div>
          <div style={{ width: 170 }}>
            <label className="field-label">Department</label>
            <input type="text" className="input" value={dept} onChange={(e) => setDept(e.target.value)} />
          </div>
          <div style={{ flex: '2 1 240px' }}>
            <label className="field-label">Description</label>
            <input type="text" className="input" value={desc} onChange={(e) => setDesc(e.target.value)} />
          </div>
          <button type="submit" className="btn btn-primary"><Plus size={14} /> Create Team</button>
        </form>
      )}

      <div className="grid-2">
        {teams.map((t) => (
          <div key={t.id} className="card card-interactive">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Shield size={16} color="var(--accent)" />
                <h3 style={{ margin: 0, fontSize: 17 }}>{t.name}</h3>
              </div>
              <span className="badge badge-violet">{t.department}</span>
            </div>
            <p style={{ margin: '0 0 12px', fontSize: 13, color: 'var(--text-secondary)' }}>{t.description}</p>
            <div style={{ fontSize: 12.5, fontWeight: 600, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Users size={14} /> Members ({t.memberCount})
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {(t.memberIds || []).map((id) => (
                <span key={id} className="badge badge-neutral">{volName(id)}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

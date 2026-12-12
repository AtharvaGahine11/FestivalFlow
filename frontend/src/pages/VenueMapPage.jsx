import React, { useEffect, useState } from 'react';
import { MapPin, Plus, Trash2 } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../hooks/AuthContext';
import { useToast } from '../components/ToastProvider';

export default function VenueMapPage() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [locations, setLocations] = useState([]);
  const [selected, setSelected] = useState(null);
  const [newLoc, setNewLoc] = useState({ name: '', category: 'Stage', xCoord: 50, yCoord: 50, description: '', verified: true });

  const isAdmin = user?.role === 'ROLE_ADMIN';
  const load = () => api.getVenueLocations().then(setLocations).catch(() => {});
  useEffect(() => { load(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await api.saveVenueLocation(newLoc);
      addToast(`Added marker: ${newLoc.name}`, 'success');
      setNewLoc({ name: '', category: 'Stage', xCoord: 50, yCoord: 50, description: '', verified: true });
      load();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteVenueLocation(id);
      if (selected?.id === id) setSelected(null);
      load();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const colorForCategory = (cat) => {
    if (cat === 'Medical') return '#ef4444';
    if (cat === 'Emergency Exit') return '#f59e0b';
    if (cat === 'Stage') return '#8b5cf6';
    if (cat === 'Registration') return '#38bdf8';
    return '#c4ff3e';
  };

  return (
    <div>
      <div style={{ marginBottom: 18 }}>
        <h1 style={{ margin: 0, fontSize: 24 }}>Interactive Venue Map</h1>
        <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--text-secondary)' }}>
          Explore stages, registration desks, medical tents, and emergency exits.
        </p>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Interactive Floor Plan */}
        <div className="card" style={{ padding: 16 }}>
          <div
            style={{
              position: 'relative',
              width: '100%',
              aspectRatio: '16 / 10',
              borderRadius: 12,
              background: 'radial-gradient(circle at 50% 40%, rgba(139,92,246,0.14), #090b12 80%)',
              border: '1px solid var(--border-strong)',
              overflow: 'hidden',
            }}
          >
            {/* Grid lines */}
            <svg width="100%" height="100%" style={{ position: 'absolute', inset: 0, opacity: 0.15 }}>
              <defs>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#9ca3af" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
            </svg>

            {locations.map((loc) => (
              <button
                key={loc.id}
                type="button"
                onClick={() => setSelected(loc)}
                style={{
                  position: 'absolute',
                  left: `${loc.xCoord}%`,
                  top: `${loc.yCoord}%`,
                  transform: 'translate(-50%, -50%)',
                  background: 'var(--bg-surface)',
                  border: `2px solid ${colorForCategory(loc.category)}`,
                  borderRadius: 999,
                  padding: '5px 10px',
                  color: 'var(--text-primary)',
                  fontSize: 11.5,
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                  boxShadow: '0 4px 14px rgba(0,0,0,0.45)',
                }}
              >
                <MapPin size={12} color={colorForCategory(loc.category)} />
                <span>{loc.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {selected && (
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <h3 style={{ margin: 0 }}>{selected.name}</h3>
                <span className={`badge ${selected.verified ? 'badge-green' : 'badge-amber'}`}>
                  {selected.verified ? 'Verified Venue Data' : 'Sample Demo Location'}
                </span>
              </div>
              <p style={{ margin: '0 0 10px', fontSize: 13.5, color: 'var(--text-secondary)' }}>{selected.description}</p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="badge badge-neutral">{selected.category} ({selected.xCoord}%, {selected.yCoord}%)</span>
                {isAdmin && (
                  <button type="button" className="btn btn-sm btn-danger" onClick={() => handleDelete(selected.id)}>
                    <Trash2 size={13} /> Remove Marker
                  </button>
                )}
              </div>
            </div>
          )}

          {isAdmin && (
            <form onSubmit={handleAdd} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <h3 className="card-title">Add Venue Marker</h3>
              <input type="text" className="input" required placeholder="Location Name" value={newLoc.name} onChange={(e) => setNewLoc({ ...newLoc, name: e.target.value })} />
              <div className="grid-3">
                <select className="select" value={newLoc.category} onChange={(e) => setNewLoc({ ...newLoc, category: e.target.value })}>
                  <option value="Stage">Stage</option>
                  <option value="Activity Area">Activity Area</option>
                  <option value="Registration">Registration</option>
                  <option value="Medical">Medical</option>
                  <option value="Emergency Exit">Emergency Exit</option>
                </select>
                <input type="number" min={5} max={95} className="input" placeholder="X %" value={newLoc.xCoord} onChange={(e) => setNewLoc({ ...newLoc, xCoord: Number(e.target.value) })} />
                <input type="number" min={5} max={95} className="input" placeholder="Y %" value={newLoc.yCoord} onChange={(e) => setNewLoc({ ...newLoc, yCoord: Number(e.target.value) })} />
              </div>
              <input type="text" className="input" placeholder="Description" value={newLoc.description} onChange={(e) => setNewLoc({ ...newLoc, description: e.target.value })} />
              <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start' }}><Plus size={14} /> Add Marker</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

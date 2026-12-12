import React, { useEffect, useState } from 'react';
import { Bell, Check } from 'lucide-react';
import { api } from '../services/api';

export default function NotificationsPage() {
  const [items, setItems] = useState([]);
  const load = () => api.getNotifications().then(setItems).catch(() => {});
  useEffect(() => { load(); }, []);

  const markRead = async (id) => {
    await api.markNotificationRead(id);
    load();
  };

  return (
    <div>
      <div style={{ marginBottom: 18 }}>
        <h1 style={{ margin: 0, fontSize: 24 }}>Notifications</h1>
        <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--text-secondary)' }}>
          Role-targeted operational updates, emergency alerts, and certificate notifications.
        </p>
      </div>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {items.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', margin: 0 }}>No notifications yet.</p>
        ) : (
          items.map((n) => (
            <div
              key={n.id}
              style={{
                padding: 14,
                borderRadius: 10,
                background: 'var(--bg-elevated)',
                border: `1px solid ${n.read ? 'var(--border-subtle)' : 'var(--accent)'}`,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <Bell size={14} color="var(--accent)" />
                  <strong>{n.title}</strong>
                  <span className="badge badge-neutral">{n.category}</span>
                </div>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{n.message}</div>
              </div>
              {!n.read && (
                <button type="button" className="btn btn-sm" onClick={() => markRead(n.id)}>
                  <Check size={13} /> Mark Read
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

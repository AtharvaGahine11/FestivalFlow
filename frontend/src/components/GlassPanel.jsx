import React from 'react';

export function GlassPanel({ children, className = '', style }) {
  return (
    <div className={`glass-panel ${className}`} style={style}>
      {children}
    </div>
  );
}

export function StatusBadge({ status }) {
  const map = {
    Assigned: 'badge-green',
    Present: 'badge-green',
    Active: 'badge-green',
    Available: 'badge-blue',
    Pending: 'badge-amber',
    Mandatory: 'badge-amber',
    Optional: 'badge-neutral',
    Absent: 'badge-red',
    'On Leave': 'badge-red',
    Inactive: 'badge-neutral',
  };
  return <span className={`badge ${map[status] || 'badge-neutral'}`}>{status}</span>;
}

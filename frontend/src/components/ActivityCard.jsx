import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { MapPin, Clock, Pencil, Trash2, UserCheck } from 'lucide-react';
import { StatusBadge } from './GlassPanel';

export default function ActivityCard({
  activity,
  assignment,
  index = 0,
  onToggleMandatory,
  onEdit,
  onDelete,
}) {
  const prefersReduced = useReducedMotion();
  const filled = Boolean(assignment);

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.25) }}
      whileHover={prefersReduced ? undefined : { y: -4 }}
      className="card card-interactive"
      style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: 20 }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 16.5 }}>{activity.name}</h3>
          <p style={{ margin: '4px 0 0', fontSize: 12.5, color: 'var(--text-secondary)' }}>
            {activity.description}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onToggleMandatory(activity)}
          style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
          title="Click to toggle Mandatory / Optional"
        >
          <StatusBadge status={activity.mandatory ? 'Mandatory' : 'Optional'} />
        </button>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, fontSize: 12.5, color: 'var(--text-secondary)' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          <Clock size={13} color="var(--accent)" /> {activity.timeSlot || 'TBD'}
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          <MapPin size={13} color="var(--accent-blue)" /> {activity.location || 'Main Campus'}
        </span>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
        {(activity.requiredSkills || []).map((s) => (
          <span key={s} className="badge badge-neutral">{s}</span>
        ))}
      </div>

      {/* Capacity bar */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, marginBottom: 5 }}>
          <span style={{ color: 'var(--text-secondary)' }}>Team Staffing</span>
          <span style={{ fontWeight: 600, color: filled ? 'var(--success)' : 'var(--warning)' }}>
            {filled ? '1 / 1 Staffed' : '0 / 1 Open'}
          </span>
        </div>
        <div style={{ height: 6, borderRadius: 999, background: 'var(--bg-elevated)', overflow: 'hidden' }}>
          <div
            style={{
              height: '100%',
              width: filled ? '100%' : '15%',
              background: filled ? 'linear-gradient(90deg, #10b981, #c4ff3e)' : 'var(--warning)',
              transition: 'width 0.4s ease',
            }}
          />
        </div>
      </div>

      <div
        style={{
          marginTop: 'auto',
          paddingTop: 12,
          borderTop: '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
        }}
      >
        {assignment ? (
          <span className="badge badge-green" style={{ gap: 5 }}>
            <UserCheck size={12} /> {assignment.volunteerName}
          </span>
        ) : (
          <span className="badge badge-neutral">Needs Volunteer</span>
        )}

        <div style={{ display: 'flex', gap: 6 }}>
          <button type="button" className="btn btn-sm" onClick={() => onEdit(activity)} aria-label={`Edit ${activity.name}`}>
            <Pencil size={13} />
          </button>
          <button type="button" className="btn btn-sm btn-danger" onClick={() => onDelete(activity)} aria-label={`Delete ${activity.name}`}>
            <Trash2 size={13} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

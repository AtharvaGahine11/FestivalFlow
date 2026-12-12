import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Pencil, Trash2, ArrowUpRight } from 'lucide-react';
import { StatusBadge } from './GlassPanel';

function getInitials(name = '') {
  return name.split(' ').map((p) => p[0]).join('').toUpperCase().slice(0, 2);
}

const AVATAR_GRADIENTS = [
  'linear-gradient(135deg, #8b5cf6, #38bdf8)',
  'linear-gradient(135deg, #a855f7, #ec4899)',
  'linear-gradient(135deg, #10b981, #38bdf8)',
  'linear-gradient(135deg, #f59e0b, #ef4444)',
];

export default function VolunteerCard({
  volunteer,
  assignment,
  index = 0,
  onSelect,
  onEdit,
  onDelete,
}) {
  const prefersReduced = useReducedMotion();
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const grad = AVATAR_GRADIENTS[index % AVATAR_GRADIENTS.length];

  const handleMouseMove = (e) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rotateX: -y * 6, rotateY: x * 6 });
  };

  return (
    <motion.div
      layout={!prefersReduced}
      initial={prefersReduced ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0, rotateX: tilt.rotateX, rotateY: tilt.rotateY }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.03, 0.2) }}
      whileHover={prefersReduced ? undefined : { y: -4 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setTilt({ rotateX: 0, rotateY: 0 })}
      className="card card-interactive"
      style={{ display: 'flex', flexDirection: 'column', gap: 14, cursor: 'pointer', padding: 18, transformPerspective: 800 }}
      onClick={() => onSelect(volunteer)}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: grad,
              color: '#fff',
              display: 'grid',
              placeItems: 'center',
              fontFamily: 'var(--font-display)',
              fontWeight: 700,
              fontSize: 15,
              flexShrink: 0,
            }}
          >
            {getInitials(volunteer.name)}
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: 15, display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{volunteer.name}</span>
              <ArrowUpRight size={14} color="var(--text-muted)" />
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
              {volunteer.experienceLevel} • {volunteer.availability}
            </div>
          </div>
        </div>
        <StatusBadge status={volunteer.attendanceStatus || 'Present'} />
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
        {(volunteer.skills || []).slice(0, 4).map((s) => (
          <span key={s} className="badge badge-neutral">{s}</span>
        ))}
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
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          {assignment ? (
            <span className="badge badge-violet">{assignment.activityName}</span>
          ) : (
            <span className="badge badge-blue">Available</span>
          )}
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button type="button" className="btn btn-sm" onClick={() => onEdit(volunteer)} aria-label={`Edit ${volunteer.name}`}>
            <Pencil size={13} />
          </button>
          <button type="button" className="btn btn-sm btn-danger" onClick={() => onDelete(volunteer)} aria-label={`Delete ${volunteer.name}`}>
            <Trash2 size={13} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

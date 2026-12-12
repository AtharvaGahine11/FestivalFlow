import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X, Mail, Calendar, Award, CheckCircle2, Clock } from 'lucide-react';
import { StatusBadge } from './GlassPanel';

function getInitials(name = '') {
  return name.split(' ').map((p) => p[0]).join('').toUpperCase().slice(0, 2);
}

export default function VolunteerProfileDrawer({ volunteer, assignment, onClose, onEdit }) {
  const prefersReduced = useReducedMotion();

  return (
    <AnimatePresence>
      {volunteer && (
        <>
          <motion.div
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(4, 5, 10, 0.7)',
              backdropFilter: 'blur(4px)',
              zIndex: 70,
            }}
          />
          <motion.aside
            initial={prefersReduced ? false : { x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            style={{
              position: 'fixed',
              top: 0,
              right: 0,
              bottom: 0,
              width: 'min(440px, 100vw)',
              background: 'var(--bg-surface)',
              borderLeft: '1px solid var(--border-strong)',
              padding: 26,
              zIndex: 75,
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: 20,
              boxShadow: 'var(--shadow-md)',
            }}
            aria-label="Volunteer profile details"
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="field-label" style={{ margin: 0 }}>Volunteer Profile</span>
              <button type="button" className="btn btn-sm" onClick={onClose} aria-label="Close profile drawer">
                <X size={15} />
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div
                style={{
                  width: 60,
                  height: 60,
                  borderRadius: 16,
                  background: 'linear-gradient(135deg, #8b5cf6, #38bdf8)',
                  color: '#fff',
                  display: 'grid',
                  placeItems: 'center',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  fontSize: 20,
                }}
              >
                {getInitials(volunteer.name)}
              </div>
              <div>
                <h2 style={{ margin: 0, fontSize: 22 }}>{volunteer.name}</h2>
                <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
                  <span className="mono">{volunteer.id}</span>
                  <span>•</span>
                  <Mail size={12} />
                  <span>{volunteer.email || 'No email'}</span>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <StatusBadge status={assignment ? 'Assigned' : 'Available'} />
              <StatusBadge status={volunteer.attendanceStatus || 'Present'} />
              <StatusBadge status={volunteer.volunteerStatus || 'Active'} />
            </div>

            <div className="card" style={{ padding: 16, background: 'var(--bg-elevated)' }}>
              <div className="field-label">Current Team Assignment</div>
              {assignment ? (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 16 }}>{assignment.activityName}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                      Compatibility Fit: {assignment.score}/10
                    </div>
                  </div>
                  <CheckCircle2 size={20} color="var(--success)" />
                </div>
              ) : (
                <div style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>
                  Currently in the available reserve pool.
                </div>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, fontSize: 13.5 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Award size={16} color="var(--accent)" />
                <div><strong>Experience:</strong> {volunteer.experienceLevel}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Clock size={16} color="var(--accent-blue)" />
                <div><strong>Availability:</strong> {volunteer.availability}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Calendar size={16} color="var(--accent-amber)" />
                <div><strong>Preferred Teams:</strong> {(volunteer.preferredActivities || []).join(', ') || 'Any'}</div>
              </div>
            </div>

            <div>
              <div className="field-label">Skills</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {(volunteer.skills || []).map((s) => (
                  <span key={s} className="badge badge-violet">{s}</span>
                ))}
              </div>
            </div>

            {volunteer.notes && (
              <div>
                <div className="field-label">Organizer Notes</div>
                <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>{volunteer.notes}</p>
              </div>
            )}

            <div style={{ marginTop: 'auto', display: 'flex', gap: 10 }}>
              <button
                type="button"
                className="btn btn-primary"
                style={{ flex: 1 }}
                onClick={() => {
                  onClose();
                  onEdit(volunteer);
                }}
              >
                Edit Volunteer Profile
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

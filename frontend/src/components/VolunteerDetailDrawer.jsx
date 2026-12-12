import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X, Mail, Phone, Award, Calendar, CheckCircle2, Clock } from 'lucide-react';
import { api } from '../services/api';
import { StatusBadge } from './GlassPanel';

const TABS = [
  'Overview',
  'Personal',
  'Assignment',
  'Attendance',
  'Tasks',
  'Schedule',
  'Certificates',
  'History',
];

function getInitials(name = '') {
  return name.split(' ').map((p) => p[0]).join('').toUpperCase().slice(0, 2);
}

export default function VolunteerDetailDrawer({ volunteerId, onClose, onEdit }) {
  const prefersReduced = useReducedMotion();
  const [tab, setTab] = useState('Overview');
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!volunteerId) return;
    setTab('Overview');
    setLoading(true);
    api.getVolunteerDetail(volunteerId)
      .then(setDetail)
      .catch(() => setDetail(null))
      .finally(() => setLoading(false));
  }, [volunteerId]);

  const vol = detail?.profile;

  return (
    <AnimatePresence>
      {volunteerId && (
        <>
          <motion.div
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            style={{ position: 'fixed', inset: 0, background: 'rgba(4, 5, 10, 0.72)', backdropFilter: 'blur(4px)', zIndex: 70 }}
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
              width: 'min(580px, 100vw)',
              background: 'var(--bg-surface)',
              borderLeft: '1px solid var(--border-strong)',
              padding: 24,
              zIndex: 75,
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            }}
            aria-label="Volunteer 360 profile"
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="field-label" style={{ margin: 0 }}>Volunteer 360° Profile</span>
              <button type="button" className="btn btn-sm" onClick={onClose}><X size={15} /></button>
            </div>

            {loading || !vol ? (
              <p style={{ color: 'var(--text-secondary)' }}>Loading volunteer record...</p>
            ) : (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div
                    style={{
                      width: 56,
                      height: 56,
                      borderRadius: 14,
                      background: 'linear-gradient(135deg, #8b5cf6, #38bdf8)',
                      color: '#fff',
                      display: 'grid',
                      placeItems: 'center',
                      fontWeight: 800,
                      fontSize: 18,
                    }}
                  >
                    {getInitials(vol.name)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <h2 style={{ margin: 0, fontSize: 20 }}>{vol.name}</h2>
                      {vol.demoData && <span className="badge badge-amber">Demo</span>}
                    </div>
                    <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                      <span className="mono">{vol.id}</span> • {vol.department || 'General'} • {vol.roleTitle || 'Volunteer'}
                    </div>
                  </div>
                  <button type="button" className="btn btn-sm btn-primary" onClick={() => { onClose(); onEdit(vol); }}>
                    Edit
                  </button>
                </div>

                {/* 8 Tabs */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, borderBottom: '1px solid var(--border-subtle)', paddingBottom: 10 }}>
                  {TABS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      className={`btn btn-sm ${tab === t ? 'btn-primary' : ''}`}
                      onClick={() => setTab(t)}
                    >
                      {t}
                    </button>
                  ))}
                </div>

                {tab === 'Overview' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <StatusBadge status={detail.assignment ? 'Assigned' : 'Available'} />
                      <StatusBadge status={vol.attendanceStatus || 'Present'} />
                      <StatusBadge status={vol.volunteerStatus || 'Active'} />
                    </div>
                    <div className="grid-2" style={{ fontSize: 13 }}>
                      <div><strong>Experience:</strong> {vol.experienceLevel}</div>
                      <div><strong>Availability:</strong> {vol.availability}</div>
                      <div><strong>Certificates:</strong> {detail.certificates?.length || 0}</div>
                      <div><strong>Tasks Assigned:</strong> {detail.tasks?.length || 0}</div>
                    </div>
                    <div>
                      <div className="field-label">Skills</div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                        {(vol.skills || []).map((s) => <span key={s} className="badge badge-violet">{s}</span>)}
                      </div>
                    </div>
                  </div>
                )}

                {tab === 'Personal' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13.5 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Mail size={14} /> {vol.email || 'Not provided'}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Phone size={14} /> {vol.phone || 'Not provided'}</div>
                    <div><strong>Department:</strong> {vol.department || '—'}</div>
                    <div><strong>Team:</strong> {vol.teamName || '—'}</div>
                    <div><strong>Preferred Activities:</strong> {(vol.preferredActivities || []).join(', ') || '—'}</div>
                    <div><strong>Registered:</strong> {vol.registeredAt || '—'}</div>
                    <div><strong>Notes:</strong> {vol.notes || '—'}</div>
                  </div>
                )}

                {tab === 'Assignment' && (
                  <div className="card" style={{ background: 'var(--bg-elevated)' }}>
                    {detail.assignment ? (
                      <>
                        <div style={{ fontWeight: 700, fontSize: 16 }}>{detail.assignment.activityName}</div>
                        <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
                          Compatibility Score: {detail.assignment.score}/10 • Status: {detail.assignment.status}
                        </div>
                      </>
                    ) : (
                      <div style={{ color: 'var(--text-secondary)', fontSize: 13.5 }}>Currently available in reserve pool.</div>
                    )}
                  </div>
                )}

                {tab === 'Attendance' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {(detail.attendanceHistory || []).length === 0 ? (
                      <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>No QR/manual attendance logs yet.</p>
                    ) : (
                      detail.attendanceHistory.map((a) => (
                        <div key={a.id} style={{ padding: 10, borderRadius: 8, background: 'var(--bg-elevated)', fontSize: 12.5 }}>
                          <strong>{a.status}</strong> via {a.method} • {a.checkInTime}
                        </div>
                      ))
                    )}
                  </div>
                )}

                {tab === 'Tasks' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {(detail.tasks || []).length === 0 ? (
                      <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>No tasks assigned.</p>
                    ) : (
                      detail.tasks.map((t) => (
                        <div key={t.id} style={{ padding: 10, borderRadius: 8, background: 'var(--bg-elevated)', fontSize: 13 }}>
                          <strong>{t.title}</strong> — <span className="badge badge-blue">{t.status}</span>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {tab === 'Schedule' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {(detail.shifts || []).map((s) => (
                      <div key={s.id} style={{ padding: 10, borderRadius: 8, background: 'var(--bg-elevated)', fontSize: 12.5 }}>
                        <Clock size={12} style={{ marginRight: 6 }} />
                        <strong>{s.title}</strong> ({s.startTime} – {s.endTime})
                      </div>
                    ))}
                  </div>
                )}

                {tab === 'Certificates' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {(detail.certificates || []).length === 0 ? (
                      <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>No certificates issued yet.</p>
                    ) : (
                      detail.certificates.map((c) => (
                        <div key={c.id} style={{ padding: 10, borderRadius: 8, background: 'var(--bg-elevated)', fontSize: 13 }}>
                          <Award size={14} style={{ marginRight: 6 }} />
                          <strong>{c.certificateType}</strong> • <span className="mono">{c.certificateCode}</span> ({c.verificationStatus})
                        </div>
                      ))
                    )}
                  </div>
                )}

                {tab === 'History' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12.5 }}>
                    <div style={{ padding: 10, borderRadius: 8, background: 'var(--bg-elevated)' }}>
                      <CheckCircle2 size={13} style={{ marginRight: 6 }} /> Profile registered ({vol.registeredAt || 'Active'})
                    </div>
                    {detail.assignment && (
                      <div style={{ padding: 10, borderRadius: 8, background: 'var(--bg-elevated)' }}>
                        <Calendar size={13} style={{ marginRight: 6 }} /> Assigned to {detail.assignment.activityName}
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

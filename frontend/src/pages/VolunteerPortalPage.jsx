import React, { useEffect, useState } from 'react';
import { QrCode, RefreshCw, Shield, Clock, CheckCircle2, Sparkles } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { useFestival } from '../hooks/FestivalContext';
import { api } from '../services/api';
import { useToast } from '../components/ToastProvider';
import { StatusBadge } from '../components/GlassPanel';
import GlassCard from '../components/ui/GlassCard';
import KpiCard from '../components/ui/KpiCard';
import StatusPill from '../components/ui/StatusPill';

function computeShiftCountdown(shift) {
  if (!shift?.shiftDate || !shift?.startTime) return 'Scheduled';
  const target = new Date(`${shift.shiftDate}T${shift.startTime}:00`);
  if (Number.isNaN(target.getTime())) return `${shift.shiftDate} • ${shift.startTime}`;
  const diffMs = target.getTime() - Date.now();
  if (diffMs <= 0) return 'Shift Active Now';
  const hours = Math.floor(diffMs / 3600000);
  const mins = Math.floor((diffMs % 3600000) / 60000);
  const secs = Math.floor((diffMs % 60000) / 1000);
  return `${hours}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
}

export default function VolunteerPortalPage({ section = 'dashboard' }) {
  const { volunteers, activities, latestResult, refreshAll } = useFestival();
  const { addToast } = useToast();
  const prefersReduced = useReducedMotion();
  const me = volunteers[0];

  const [qrData, setQrData] = useState(null);
  const [history, setHistory] = useState([]);
  const [shifts, setShifts] = useState([]);
  const [shiftId, setShiftId] = useState('');
  const [reason, setReason] = useState('');
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [countdown, setCountdown] = useState('');

  const myAssignment = latestResult?.assignments?.find((a) => a.volunteerId === me?.id);
  const myActivity = activities.find((a) => a.id === myAssignment?.activityId);

  useEffect(() => {
    if (!me) return;
    if (section === 'qr') {
      api.getQr(me.id).then(setQrData).catch(() => {});
      api.getVolunteerAttendance(me.id).then(setHistory).catch(() => {});
    }
    if (section === 'schedule' || section === 'dashboard') {
      api.getShifts().then((s) => {
        setShifts(s);
        if (s[0]) setShiftId(s[0].id);
      }).catch(() => {});
    }
  }, [me, section]);

  useEffect(() => {
    if (!shifts[0]) return undefined;
    const update = () => setCountdown(computeShiftCountdown(shifts[0]));
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [shifts]);

  if (!me) {
    return <GlassCard>Loading your volunteer profile...</GlassCard>;
  }

  const handleQrAction = async (action) => {
    if (!qrData?.token) return;
    try {
      await api.scanQr(qrData.token, action);
      addToast(action === 'CHECK_IN' ? 'Checked in successfully!' : 'Checked out successfully!', 'success');
      api.getVolunteerAttendance(me.id).then(setHistory).catch(() => {});
      refreshAll();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleShiftRequest = async (e) => {
    e.preventDefault();
    try {
      await api.createShiftRequest({ shiftId, volunteerId: me.id, requestType: 'SWAP', reason });
      addToast('Shift change request submitted to your Team Leader.', 'success');
      setReason('');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleTicketMove = (e) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 12, ry: x * 12 }); // max ~6 deg
  };

  if (section === 'qr') {
    return (
      <div>
        <div style={{ marginBottom: 18 }}>
          <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.14em', color: '#c8ff5a', marginBottom: 4 }}>
            Digital Crew Credential
          </div>
          <h1 style={{ margin: 0, fontSize: 26 }}>My QR Attendance Pass</h1>
        </div>
        <div className="grid-2">
          <motion.div
            onPointerMove={handleTicketMove}
            onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
            animate={prefersReduced ? undefined : { rotateX: tilt.rx, rotateY: tilt.ry }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
            style={{ transformPerspective: 900 }}
          >
            <GlassCard
              accentColor="#c8ff5a"
              style={{
                textAlign: 'center',
                background: 'linear-gradient(145deg, rgba(200, 255, 90, 0.09), rgba(12, 15, 26, 0.92) 55%)',
                borderColor: 'rgba(200, 255, 90, 0.34)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <StatusPill label="Verified Pass" color="#c8ff5a" pulse icon={Sparkles} />
                <span className="mono" style={{ fontSize: 11.5, color: '#94a3b8' }}>{me.id}</span>
              </div>
              {qrData ? (
                <>
                  <img
                    src={qrData.qrImageBase64}
                    alt="Personal QR Credential"
                    style={{ width: 215, height: 215, borderRadius: 14, border: '4px solid #fff', marginBottom: 14 }}
                  />
                  <div className="mono" style={{ fontSize: 13, marginBottom: 14, color: '#c8ff5a' }}>
                    {qrData.token}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <button type="button" className="btn btn-lime" onClick={() => handleQrAction('CHECK_IN')}>
                      <CheckCircle2 size={14} /> Check In Now
                    </button>
                    <button type="button" className="btn" onClick={() => handleQrAction('CHECK_OUT')}>
                      Check Out
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => api.revokeQr(me.id).then((d) => { setQrData(d); addToast('QR token rotated', 'info'); })}
                    >
                      <RefreshCw size={13} /> Rotate Token
                    </button>
                  </div>
                </>
              ) : (
                <p>Generating opaque QR credential...</p>
              )}
            </GlassCard>
          </motion.div>

          <GlassCard accentColor="#c8ff5a">
            <h3 className="card-title" style={{ marginBottom: 12 }}>Attendance History</h3>
            {history.length === 0 ? (
              <p style={{ color: '#94a3b8', fontSize: 13.5 }}>No check-ins recorded yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {history.map((h) => (
                  <div key={h.id} style={{ padding: 10, borderRadius: 10, background: 'rgba(255,255,255,0.035)', fontSize: 13 }}>
                    <strong>{h.status}</strong> via <span className="mono">{h.method}</span>
                    <div style={{ fontSize: 11.5, color: '#94a3b8' }}>
                      In: {h.checkInTime || '—'} {h.checkOutTime ? `| Out: ${h.checkOutTime}` : ''}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>
        </div>
      </div>
    );
  }

  if (section === 'schedule') {
    return (
      <div>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 18 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>My Duty Schedule &amp; Shift Requests</h1>
          {shifts[0] && (
            <StatusPill label={`Next Shift: ${countdown}`} color="#c8ff5a" pulse icon={Clock} />
          )}
        </div>
        <div className="grid-2">
          <GlassCard accentColor="#c8ff5a">
            <h3 className="card-title" style={{ marginBottom: 12 }}>Festival Shifts</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {shifts.map((s) => (
                <div key={s.id} style={{ padding: 12, borderRadius: 12, background: 'rgba(255,255,255,0.035)' }}>
                  <div style={{ fontWeight: 700 }}>{s.title}</div>
                  <div style={{ fontSize: 12.5, color: '#94a3b8' }}>
                    {s.shiftType} • {s.shiftDate} • {s.startTime} – {s.endTime}
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard accentColor="#c8ff5a">
            <form onSubmit={handleShiftRequest} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <h3 className="card-title">Request Shift Change / Unavailability</h3>
              <div>
                <label className="field-label">Shift</label>
                <select className="select" value={shiftId} onChange={(e) => setShiftId(e.target.value)}>
                  {shifts.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
                </select>
              </div>
              <div>
                <label className="field-label">Reason *</label>
                <textarea className="textarea" rows={3} required value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Explain schedule conflict..." />
              </div>
              <button type="submit" className="btn btn-lime" style={{ alignSelf: 'flex-start' }}>Submit Request</button>
            </form>
          </GlassCard>
        </div>
      </div>
    );
  }

  if (section === 'profile') {
    return (
      <div>
        <h1 style={{ margin: '0 0 18px', fontSize: 24 }}>My Volunteer Profile</h1>
        <GlassCard accentColor="#c8ff5a">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div>
              <h2 style={{ margin: 0 }}>{me.name}</h2>
              <div style={{ color: '#94a3b8', fontSize: 13 }}>{me.email} • ID: <span className="mono">{me.id}</span></div>
            </div>
            <StatusBadge status={me.attendanceStatus || 'Present'} />
          </div>
          <div className="grid-2" style={{ fontSize: 14 }}>
            <div><strong>Experience:</strong> {me.experienceLevel}</div>
            <div><strong>Availability:</strong> {me.availability}</div>
            <div><strong>Skills:</strong> {(me.skills || []).join(', ')}</div>
            <div><strong>Preferred Activities:</strong> {(me.preferredActivities || []).join(', ')}</div>
          </div>
        </GlassCard>
      </div>
    );
  }

  // Default: My Dashboard / My Assignment
  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 18 }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.14em', color: '#c8ff5a', marginBottom: 4 }}>
            Volunteer Space
          </div>
          <h1 style={{ margin: 0, fontSize: 26 }}>Welcome, {me.name}</h1>
        </div>
        {shifts[0] && (
          <StatusPill label={`Next Shift: ${countdown}`} color="#c8ff5a" pulse icon={Clock} />
        )}
      </div>

      <div className="noc-kpi-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
        <KpiCard label="Attendance Status" value={me.attendanceStatus || 'Pending'} icon={QrCode} accentColor="#c8ff5a" delay={0.05} />
        <KpiCard label="Assigned Team" value={myAssignment ? myAssignment.activityName : 'Reserve Pool'} icon={Shield} accentColor="#8b5cf6" delay={0.11} />
        <KpiCard label="Shift Availability" value={me.availability} icon={Clock} accentColor="#22d3ee" delay={0.17} />
      </div>

      <GlassCard delay={0.22} accentColor="#c8ff5a">
        <h3 className="card-title" style={{ marginBottom: 10 }}>My Assigned Activity Details</h3>
        {myAssignment ? (
          <div>
            <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>{myAssignment.activityName}</div>
            <p style={{ margin: '0 0 8px', color: '#94a3b8' }}>{myActivity?.description}</p>
            <div style={{ fontSize: 13, color: '#94a3b8' }}>
              Location: <strong>{myActivity?.location || 'Main Campus'}</strong> • Schedule: <strong>{myActivity?.timeSlot || 'TBD'}</strong>
            </div>
          </div>
        ) : (
          <p style={{ color: '#94a3b8', margin: 0 }}>
            You are currently in the available reserve pool. Your coordinator will notify you once assigned.
          </p>
        )}
      </GlassCard>
    </div>
  );
}

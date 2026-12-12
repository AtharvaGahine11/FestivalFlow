import React, { useEffect, useState } from 'react';
import { Radio, Users, AlertTriangle, CheckSquare, ClipboardCheck, Check, X, ArrowLeftRight } from 'lucide-react';
import { api } from '../services/api';
import { useFestival } from '../hooks/FestivalContext';
import { useAuth } from '../hooks/AuthContext';
import { useToast } from '../components/ToastProvider';
import GlassCard from '../components/ui/GlassCard';
import KpiCard from '../components/ui/KpiCard';
import StatusPill from '../components/ui/StatusPill';
import LivePulse from '../components/ui/LivePulse';

function getInitials(name = '') {
  return name.split(' ').map((p) => p[0]).join('').toUpperCase().slice(0, 2);
}

export default function CommandCenterPage() {
  const { volunteers } = useFestival();
  const { user } = useAuth();
  const { addToast } = useToast();
  const [snapshot, setSnapshot] = useState(null);
  const [liveFeed, setLiveFeed] = useState([]);
  const [shiftRequests, setShiftRequests] = useState([]);
  const [connected, setConnected] = useState(false);

  const isLeaderOrAdmin = user?.role === 'ROLE_ADMIN' || user?.role === 'ROLE_TEAM_LEADER';

  const loadSnapshot = () => {
    api.getLiveSnapshot().then(setSnapshot).catch(() => {});
    if (isLeaderOrAdmin) {
      api.getShiftRequests().then(setShiftRequests).catch(() => {});
    }
  };

  useEffect(() => {
    loadSnapshot();
    const es = api.createLiveEventSource();
    es.addEventListener('connected', () => setConnected(true));
    es.addEventListener('festival-update', (ev) => {
      try {
        const data = JSON.parse(ev.data);
        setLiveFeed((prev) => [data, ...prev].slice(0, 20));
        loadSnapshot();
      } catch {}
    });
    es.onerror = () => setConnected(false);
    return () => es.close();
  }, []);

  const handleReviewSwap = async (reqId, status) => {
    try {
      await api.reviewShiftRequest(reqId, status);
      addToast(`Shift request ${status.toLowerCase()}!`, 'success');
      loadSnapshot();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const pendingSwaps = shiftRequests.filter((r) => (r.status || 'Pending') === 'Pending');

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 18 }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.14em', color: '#22d3ee', marginBottom: 4 }}>
            Real-Time Operations
          </div>
          <h1 style={{ margin: 0, fontSize: 26, letterSpacing: '-0.02em' }}>
            {user?.role === 'ROLE_TEAM_LEADER' ? 'Team Leader Console' : 'Live Festival Command Center'}
          </h1>
        </div>
        <StatusPill
          label={connected ? 'SSE Stream Live' : 'Reconnecting'}
          color={connected ? '#c8ff5a' : '#f59e0b'}
          pulse={connected}
          icon={Radio}
        />
      </div>

      {/* Stacked Roster Avatar Row with Pulsing Pending Check-in Dots */}
      {volunteers.length > 0 && (
        <GlassCard delay={0.04} accentColor="#22d3ee" style={{ marginBottom: 18, padding: '14px 18px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <div>
              <div style={{ fontSize: 10.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.11em', color: '#22d3ee' }}>
                Live Crew Roster
              </div>
              <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 2 }}>
                Pulsing cyan/amber dots indicate pending check-ins
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              {volunteers.slice(0, 12).map((v, idx) => {
                const isPending = (v.attendanceStatus || 'Present') === 'Pending';
                const isAbsent = v.attendanceStatus === 'Absent';
                const dotColor = isPending ? '#f59e0b' : isAbsent ? '#fb7185' : '#c8ff5a';
                return (
                  <div
                    key={v.id}
                    title={`${v.name} • ${v.attendanceStatus || 'Present'}`}
                    style={{
                      position: 'relative',
                      marginLeft: idx === 0 ? 0 : -6,
                      width: 38,
                      height: 38,
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #22d3ee, #6366f1)',
                      border: '2px solid #090b12',
                      display: 'grid',
                      placeItems: 'center',
                      fontSize: 12,
                      fontWeight: 700,
                      color: '#fff',
                    }}
                  >
                    {getInitials(v.name)}
                    <span style={{ position: 'absolute', bottom: -1, right: -1 }}>
                      <LivePulse color={dotColor} size={8} active={isPending} />
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </GlassCard>
      )}

      {snapshot && (
        <div className="noc-kpi-grid">
          <KpiCard label="Present On-Site" value={snapshot.presentCount} suffix={` / ${snapshot.totalVolunteers}`} icon={ClipboardCheck} accentColor="#c8ff5a" delay={0.08} progressCurrent={snapshot.presentCount} progressTotal={snapshot.totalVolunteers} />
          <KpiCard label="Active Teams" value={snapshot.activeTeams} icon={Users} accentColor="#22d3ee" delay={0.14} />
          <KpiCard label="Pending Tasks" value={snapshot.pendingTasksCount} icon={CheckSquare} accentColor="#8b5cf6" delay={0.2} />
          <KpiCard label="Emergency Alerts" value={snapshot.pendingEmergencies?.length || 0} icon={AlertTriangle} accentColor="#fb7185" delay={0.26} />
          <KpiCard label="Shift Swaps" value={pendingSwaps.length} meta="Awaiting review" icon={ArrowLeftRight} accentColor="#f59e0b" delay={0.32} />
        </div>
      )}

      <div className="grid-2">
        <GlassCard delay={0.36} accentColor="#22d3ee">
          <h3 className="card-title" style={{ marginBottom: 12 }}>Shift Swap Requests</h3>
          {pendingSwaps.length === 0 ? (
            <p style={{ color: '#94a3b8', fontSize: 13.5, margin: 0 }}>
              No pending shift swap requests right now.
            </p>
          ) : (
            <div style={{ display: 'grid', gap: 10 }}>
              {pendingSwaps.map((req) => (
                <div
                  key={req.id}
                  style={{
                    padding: 12,
                    borderRadius: 12,
                    background: 'rgba(255,255,255,0.035)',
                    border: '1px solid rgba(34, 211, 238, 0.25)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{req.requestType || 'SWAP'} • {req.volunteerId}</div>
                    <div style={{ fontSize: 12, color: '#94a3b8' }}>{req.reason}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button type="button" className="btn btn-sm btn-success" onClick={() => handleReviewSwap(req.id, 'Approved')}>
                      <Check size={13} /> Approve
                    </button>
                    <button type="button" className="btn btn-sm btn-danger" onClick={() => handleReviewSwap(req.id, 'Rejected')}>
                      <X size={13} /> Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </GlassCard>

        <GlassCard delay={0.42}>
          <h3 className="card-title" style={{ marginBottom: 12 }}>Real-Time Event Feed (SSE)</h3>
          {liveFeed.length === 0 ? (
            <p style={{ color: '#94a3b8', fontSize: 13.5, margin: 0 }}>
              Listening for live check-ins, task updates, allocations, and emergency alerts...
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {liveFeed.map((item, idx) => (
                <div key={idx} style={{ padding: 10, borderRadius: 10, background: 'rgba(255,255,255,0.035)', border: '1px solid rgba(255,255,255,0.08)', fontSize: 13 }}>
                  <span className="badge badge-violet" style={{ marginRight: 8 }}>{item.type}</span>
                  <span>{item.message}</span>
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      </div>
    </div>
  );
}

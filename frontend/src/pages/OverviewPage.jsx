import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Users,
  UserCheck,
  UserPlus,
  CalendarClock,
  ClipboardCheck,
  Clock,
  Plus,
  Sparkles,
  MapPin,
  Calendar,
  CalendarPlus,
  MailPlus,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useFestival } from '../hooks/FestivalContext';
import { useToast } from '../components/ToastProvider';
import CreateEventModal from '../components/CreateEventModal';
import { StatusBadge } from '../components/GlassPanel';
import GlassCard from '../components/ui/GlassCard';
import KpiCard from '../components/ui/KpiCard';
import StatusPill from '../components/ui/StatusPill';
import RingGauge from '../components/ui/RingGauge';
import AnimatedNumber from '../components/ui/AnimatedNumber';

const STATUS_COLORS = ['#c8ff5a', '#22d3ee', '#8b5cf6', '#f59e0b'];

function getInitials(name = '') {
  return name.split(' ').map((p) => p[0]).join('').toUpperCase().slice(0, 2);
}

export default function OverviewPage() {
  const {
    festival,
    volunteers,
    activities,
    latestResult,
    solving,
    runAllocation,
    error,
  } = useFestival();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const prefersReduced = useReducedMotion();

  const [newEventOpen, setNewEventOpen] = useState(false);
  const [hoverBarIdx, setHoverBarIdx] = useState(null);
  const [hoverSliceIdx, setHoverSliceIdx] = useState(null);

  const assignedMap = new Map();
  if (latestResult?.assignments) {
    latestResult.assignments.forEach((a) => assignedMap.set(a.volunteerId, a.activityName));
  }

  const assignedCount = latestResult ? latestResult.assignedVolunteersCount : 0;
  const availableCount = volunteers.length - assignedCount;
  const presentCount = volunteers.filter((v) => v.attendanceStatus === 'Present').length;
  const pendingCount = volunteers.length - assignedCount;

  const readinessPct = latestResult && activities.length > 0
    ? Math.round((latestResult.filledSlotsCount / activities.length) * 100)
    : volunteers.length > 0 && activities.length > 0
      ? 100
      : 0;

  const teamDistribution = activities.map((act) => {
    const assignedToTeam = latestResult
      ? latestResult.assignments.filter((a) => a.activityId === act.id).length
      : 0;
    const preferredBy = volunteers.filter((v) =>
      (v.preferredActivities || []).some((p) => p.toLowerCase() === act.name.toLowerCase())
    ).length;
    return {
      team: act.name.split(' ')[0],
      assigned: assignedToTeam,
      interested: preferredBy,
    };
  });

  const statusOverviewData = [
    { name: 'Assigned', value: assignedCount },
    { name: 'Available', value: Math.max(0, availableCount) },
    { name: 'Pending Check-in', value: volunteers.filter((v) => v.attendanceStatus === 'Pending').length },
  ].filter((d) => d.value > 0);

  const handleGenerateAllocation = async () => {
    try {
      const res = await runAllocation();
      addToast(
        res.feasible
          ? `Assigned ${res.assignedVolunteersCount} volunteers across ${res.filledSlotsCount} teams.`
          : 'Some mandatory teams could not be covered with current restrictions.',
        res.feasible ? 'success' : 'error'
      );
      navigate('/admin/results');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 14, marginBottom: 22 }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.14em', color: '#c8ff5a', marginBottom: 4 }}>
            Operations Control Room
          </div>
          <h1 style={{ margin: 0, fontSize: 28, letterSpacing: '-0.025em' }}>Festival Overview</h1>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
          <button type="button" className="btn" onClick={() => setNewEventOpen(true)}>
            <CalendarPlus size={15} /> New Event
          </button>
          <button type="button" className="btn" onClick={() => navigate('/admin/volunteers?invite=1')}>
            <MailPlus size={15} /> Invite Volunteer
          </button>
          <button type="button" className="btn" onClick={() => navigate('/admin/volunteers')}>
            <Plus size={15} /> Add Volunteer
          </button>
          <button type="button" className="btn" onClick={() => navigate('/admin/activities')}>
            <Plus size={15} /> Create Team
          </button>

          <div className="noc-hero-cta-wrap">
            <motion.button
              type="button"
              className="btn btn-primary"
              onClick={handleGenerateAllocation}
              disabled={solving}
              whileTap={prefersReduced || solving ? undefined : { scale: 0.98 }}
              style={{ borderRadius: 10.5, border: 'none' }}
            >
              <Sparkles size={15} /> {solving ? 'Generating...' : 'Generate Optimal Allocation'}
            </motion.button>
          </div>
        </div>
      </div>

      <CreateEventModal
        open={newEventOpen}
        onClose={() => setNewEventOpen(false)}
        onCreated={() => navigate('/admin/volunteers?invite=1')}
      />

      {error && (
        <GlassCard style={{ marginBottom: 18, borderColor: 'rgba(251, 113, 133, 0.5)', color: '#fb7185' }}>
          <strong>Server Connection Issue:</strong> {error}
        </GlassCard>
      )}

      {/* Event Hero Card with Staffing Readiness Ring */}
      <GlassCard
        delay={0.04}
        style={{
          marginBottom: 20,
          background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.16), rgba(11, 14, 24, 0.92) 60%)',
          borderColor: 'rgba(139, 92, 246, 0.32)',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 18 }}>
          <div style={{ minWidth: 0, flex: '1 1 320px' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <StatusPill label="Live Event" color="#c8ff5a" pulse />
              <span style={{ fontSize: 12.5, color: '#94a3b8', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Calendar size={13} /> {festival?.date || 'Upcoming'}
              </span>
              <span style={{ fontSize: 12.5, color: '#94a3b8', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <MapPin size={13} /> {festival?.location || 'Main Campus'}
              </span>
            </div>
            <h2 style={{ margin: 0, fontSize: 21, letterSpacing: '-0.02em' }}>{festival?.name || 'Festival Operations'}</h2>
            <p style={{ margin: '5px 0 0', fontSize: 13.5, color: '#94a3b8' }}>
              {festival?.description}
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <RingGauge
              percent={readinessPct}
              size={66}
              strokeWidth={6}
              color={latestResult ? '#c8ff5a' : '#8b5cf6'}
              label={`${readinessPct}%`}
            />
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 10.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#94a3b8' }}>
                Staffing Readiness
              </div>
              <AnimatePresence mode="wait">
                <motion.div
                  key={latestResult ? 'staffed' : 'ready'}
                  initial={prefersReduced ? false : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.25 }}
                  className="display-font"
                  style={{ fontSize: 22, fontWeight: 700, color: latestResult ? '#c8ff5a' : '#f8fafc', fontVariantNumeric: 'tabular-nums' }}
                >
                  {latestResult ? `${latestResult.filledSlotsCount} / ${activities.length} Teams Staffed` : 'Ready to Allocate'}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Animated KPI Cards */}
      <div className="noc-kpi-grid">
        <KpiCard
          label="Total Volunteers"
          value={volunteers.length}
          meta={`${volunteers.filter((v) => v.volunteerStatus === 'Active').length} active profiles`}
          icon={Users}
          accentColor="#8b5cf6"
          delay={0.08}
          sparkPoints={[4, 5, 6, 6, 7, 8, Math.max(1, volunteers.length)]}
        />
        <KpiCard
          label="Assigned Volunteers"
          value={latestResult ? assignedCount : '—'}
          meta={latestResult ? `${latestResult.filledSlotsCount} teams staffed` : undefined}
          hint="Run allocation to assign"
          icon={UserCheck}
          accentColor="#c8ff5a"
          delay={0.14}
          sparkPoints={[0, 2, 3, 5, 6, 7, assignedCount]}
        />
        <KpiCard
          label="Available Volunteers"
          value={latestResult ? availableCount : volunteers.length}
          meta="Ready for placement"
          icon={UserPlus}
          accentColor="#22d3ee"
          delay={0.2}
          sparkPoints={[8, 7, 6, 5, 6, 5, Math.max(1, availableCount)]}
        />
        <KpiCard
          label="Activity Teams"
          value={activities.length}
          meta={`${activities.filter((a) => a.mandatory).length} mandatory teams`}
          icon={CalendarClock}
          accentColor="#f59e0b"
          delay={0.26}
          sparkPoints={[3, 4, 5, 6, 7, 8, Math.max(1, activities.length)]}
        />
        <KpiCard
          label="Attendance"
          value={presentCount}
          suffix={` / ${volunteers.length}`}
          meta="Checked in as Present"
          icon={ClipboardCheck}
          accentColor="#c8ff5a"
          delay={0.32}
          progressCurrent={presentCount}
          progressTotal={volunteers.length}
          sparkPoints={[2, 3, 4, 4, 5, 6, presentCount]}
        />
        <KpiCard
          label="Pending Assignments"
          value={latestResult ? pendingCount : volunteers.length}
          meta="Unassigned reserve"
          icon={Clock}
          accentColor="#a855f7"
          delay={0.38}
          sparkPoints={[8, 7, 6, 5, 4, 3, Math.max(1, pendingCount)]}
        />
      </div>

      {/* Charts */}
      <div className="grid-2" style={{ marginBottom: 20 }}>
        <GlassCard delay={0.44}>
          <div className="card-header">
            <div>
              <h3 className="card-title">Volunteer Distribution by Team</h3>
              <p className="card-subtitle">Assigned staffing vs. volunteer preferences</p>
            </div>
          </div>
          <div style={{ height: 245 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={teamDistribution}
                onMouseLeave={() => setHoverBarIdx(null)}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" />
                <XAxis dataKey="team" stroke="#94a3b8" fontSize={11.5} />
                <YAxis allowDecimals={false} stroke="#94a3b8" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    background: 'rgba(13, 16, 28, 0.96)',
                    border: '1px solid rgba(139, 92, 246, 0.4)',
                    borderRadius: 12,
                  }}
                />
                <Bar
                  dataKey="assigned"
                  name="Assigned"
                  radius={[6, 6, 0, 0]}
                  isAnimationActive={!prefersReduced}
                  animationDuration={700}
                  onMouseEnter={(_, idx) => setHoverBarIdx(idx)}
                >
                  {teamDistribution.map((_, idx) => (
                    <Cell
                      key={idx}
                      fill="#c8ff5a"
                      fillOpacity={hoverBarIdx === null || hoverBarIdx === idx ? 1 : 0.32}
                    />
                  ))}
                </Bar>
                <Bar
                  dataKey="interested"
                  name="Preferred By"
                  radius={[6, 6, 0, 0]}
                  isAnimationActive={!prefersReduced}
                  animationDuration={850}
                  animationBegin={140}
                  onMouseEnter={(_, idx) => setHoverBarIdx(idx)}
                >
                  {teamDistribution.map((_, idx) => (
                    <Cell
                      key={idx}
                      fill="#8b5cf6"
                      fillOpacity={hoverBarIdx === null || hoverBarIdx === idx ? 1 : 0.32}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard delay={0.5}>
          <div className="card-header">
            <div>
              <h3 className="card-title">Volunteer Status Overview</h3>
              <p className="card-subtitle">Current deployment &amp; check-in split</p>
            </div>
          </div>
          <div style={{ height: 245, position: 'relative' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart onMouseLeave={() => setHoverSliceIdx(null)}>
                <Pie
                  data={statusOverviewData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={84}
                  paddingAngle={3}
                  isAnimationActive={!prefersReduced}
                  animationDuration={800}
                  onMouseEnter={(_, idx) => setHoverSliceIdx(idx)}
                  label
                >
                  {statusOverviewData.map((_, i) => (
                    <Cell
                      key={i}
                      fill={STATUS_COLORS[i % STATUS_COLORS.length]}
                      fillOpacity={hoverSliceIdx === null || hoverSliceIdx === i ? 1 : 0.3}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: 'rgba(13, 16, 28, 0.96)',
                    border: '1px solid rgba(139, 92, 246, 0.4)',
                    borderRadius: 12,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            {/* Center Donut Metric */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'grid',
                placeItems: 'center',
                pointerEvents: 'none',
              }}
            >
              <div style={{ textAlign: 'center' }}>
                <div className="display-font" style={{ fontSize: 22, fontWeight: 700, color: '#f8fafc', lineHeight: 1 }}>
                  <AnimatedNumber value={volunteers.length} />
                </div>
                <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#94a3b8', marginTop: 2 }}>
                  Crew
                </div>
              </div>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Volunteer Activity Feed */}
      <GlassCard delay={0.56}>
        <div className="card-header">
          <div>
            <h3 className="card-title">Recent Volunteer Registrations &amp; Activity</h3>
            <p className="card-subtitle">Live status across registered festival crew</p>
          </div>
          <button type="button" className="btn btn-sm" onClick={() => navigate('/admin/volunteers')}>
            Open Directory
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12 }}>
          {volunteers.slice(0, 6).map((v) => {
            const team = assignedMap.get(v.id);
            return (
              <div
                key={v.id}
                onClick={() => navigate('/admin/volunteers')}
                style={{
                  padding: 14,
                  borderRadius: 14,
                  background: 'rgba(255, 255, 255, 0.035)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  cursor: 'pointer',
                  transition: 'border-color 0.2s ease, background 0.2s ease',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 10,
                      background: 'linear-gradient(135deg, #8b5cf6, #22d3ee)',
                      color: '#fff',
                      display: 'grid',
                      placeItems: 'center',
                      fontWeight: 700,
                      fontSize: 13,
                      flexShrink: 0,
                    }}
                  >
                    {getInitials(v.name)}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 13.5 }}>{v.name}</div>
                    <div style={{ fontSize: 11.5, color: '#94a3b8', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {team ? `Assigned → ${team}` : `${v.experienceLevel} • ${v.availability}`}
                    </div>
                  </div>
                </div>
                <StatusBadge status={v.attendanceStatus || 'Present'} />
              </div>
            );
          })}
        </div>
      </GlassCard>
    </div>
  );
}

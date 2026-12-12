import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  LayoutDashboard,
  Radio,
  Users,
  Shield,
  CalendarClock,
  Clock,
  ClipboardCheck,
  CheckSquare,
  Sliders,
  BarChart3,
  AlertTriangle,
  Bell,
  Award,
  Bot,
  Settings,
  QrCode,
  User,
  LogOut,
  Sun,
  Moon,
  Menu,
  X,
  CalendarPlus,
  Command,
} from 'lucide-react';
import { useFestival } from '../hooks/FestivalContext';
import { useAuth } from '../hooks/AuthContext';
import CreateEventModal from '../components/CreateEventModal';
import LivePulse from '../components/ui/LivePulse';
import CommandPalette from '../components/ui/CommandPalette';

const ADMIN_NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/command-center', label: 'Live Command Center', icon: Radio },
  { to: '/admin/volunteers', label: 'Volunteers', icon: Users },
  { to: '/admin/teams', label: 'Teams & Leaders', icon: Shield },
  { to: '/admin/activities', label: 'Activities', icon: CalendarClock },
  { to: '/admin/shifts', label: 'Shifts', icon: Clock },
  { to: '/admin/attendance', label: 'QR Attendance', icon: ClipboardCheck },
  { to: '/admin/tasks', label: 'Tasks', icon: CheckSquare },
  { to: '/admin/allocation', label: 'Smart Allocation', icon: Sliders },
  { to: '/admin/results', label: 'Results & Reports', icon: BarChart3 },
  { to: '/admin/emergency', label: 'Emergency Replace', icon: AlertTriangle },
  { to: '/admin/notifications', label: 'Notifications', icon: Bell },
  { to: '/admin/certificates', label: 'Certificates', icon: Award },
  { to: '/admin/assistant', label: 'AI Assistant', icon: Bot },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

const LEADER_NAV = [
  { to: '/leader', label: 'Team Dashboard', icon: LayoutDashboard, end: true },
  { to: '/leader/team', label: 'My Team', icon: Users },
  { to: '/leader/attendance', label: 'Team Attendance', icon: ClipboardCheck },
  { to: '/leader/tasks', label: 'Tasks', icon: CheckSquare },
  { to: '/leader/shifts', label: 'Shifts & Swaps', icon: Clock },
  { to: '/leader/emergency', label: 'Replacements', icon: AlertTriangle },
  { to: '/leader/activities', label: 'Activities', icon: CalendarClock },
  { to: '/leader/notifications', label: 'Notifications', icon: Bell },
];

const VOLUNTEER_NAV = [
  { to: '/volunteer', label: 'My Dashboard', icon: LayoutDashboard, end: true },
  { to: '/volunteer/profile', label: 'My Profile', icon: User },
  { to: '/volunteer/assignment', label: 'My Assignment', icon: Shield },
  { to: '/volunteer/schedule', label: 'My Schedule', icon: Clock },
  { to: '/volunteer/qr', label: 'QR Attendance', icon: QrCode },
  { to: '/volunteer/tasks', label: 'My Tasks', icon: CheckSquare },
  { to: '/volunteer/notifications', label: 'Notifications', icon: Bell },
  { to: '/volunteer/certificate', label: 'My Certificate', icon: Award },
];

export default function DashboardLayout() {
  const { festivals, festival, switchEvent, backendOnline, loading } = useFestival();
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [newEventOpen, setNewEventOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const [scheme, setScheme] = useState(() => {
    try {
      return localStorage.getItem('color-scheme') || 'dark';
    } catch {
      return 'dark';
    }
  });

  useEffect(() => {
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.setAttribute('content', scheme);
    try {
      localStorage.setItem('color-scheme', scheme);
    } catch {}
  }, [scheme]);

  const role = user?.role || 'ROLE_VOLUNTEER';
  const navItems = role === 'ROLE_ADMIN' ? ADMIN_NAV : role === 'ROLE_TEAM_LEADER' ? LEADER_NAV : VOLUNTEER_NAV;
  const roleLabel = role === 'ROLE_ADMIN' ? 'Admin Portal' : role === 'ROLE_TEAM_LEADER' ? 'Team Leader Portal' : 'Volunteer Portal';
  const roleColor = role === 'ROLE_ADMIN' ? '#8b5cf6' : role === 'ROLE_TEAM_LEADER' ? '#22d3ee' : '#c8ff5a';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <div className="noc-aurora" aria-hidden="true" />
      <div className="grain-overlay" />

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="brand">
          <motion.div
            className="brand-mark"
            animate={
              prefersReduced
                ? undefined
                : { boxShadow: [`0 0 14px ${roleColor}44`, `0 0 26px ${roleColor}80`, `0 0 14px ${roleColor}44`] }
            }
            transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
            style={{ borderColor: `${roleColor}66`, background: 'transparent', padding: 0, overflow: 'hidden' }}
          >
            <img src="/logo.png" alt="FestivalFlow logo" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
          </motion.div>
          <div className="brand-text-block" style={{ minWidth: 0, flex: 1 }}>
            <div className="brand-title">FESTIVALFLOW</div>
            <div className="brand-sub" style={{ color: roleColor, fontWeight: 600 }}>{roleLabel}</div>
          </div>
          <button type="button" className="btn btn-sm mobile-menu-btn" onClick={() => setSidebarOpen(false)} aria-label="Close navigation">
            <X size={15} />
          </button>
        </div>

        <nav className="nav-list" aria-label="Portal navigation">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              title={label}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId={prefersReduced ? undefined : 'sidebar-active-pill'}
                      className="nav-active-pill"
                      style={{
                        background: `${roleColor}1f`,
                        borderColor: `${roleColor}55`,
                        boxShadow: `0 0 18px ${roleColor}22`,
                      }}
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    />
                  )}
                  <motion.span
                    whileHover={prefersReduced ? undefined : { scale: 1.14 }}
                    style={{ display: 'inline-flex', color: isActive ? roleColor : 'inherit' }}
                  >
                    <Icon size={16} />
                  </motion.span>
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div style={{ paddingTop: 12, borderTop: '1px solid var(--border-subtle)', marginTop: 12, display: 'flex', flexDirection: 'column', gap: 4 }}>
          <button type="button" className="nav-item" style={{ background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', width: '100%' }} onClick={handleLogout}>
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button type="button" className="btn btn-sm mobile-menu-btn" onClick={() => setSidebarOpen(true)} aria-label="Open navigation">
              <Menu size={16} />
            </button>
            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                {role === 'ROLE_ADMIN' && festivals.length > 1 ? (
                  <select
                    className="select"
                    aria-label="Switch active festival event"
                    value={festival?.id || ''}
                    onChange={(e) => switchEvent(e.target.value)}
                    style={{
                      padding: '4px 10px',
                      fontSize: 13,
                      fontWeight: 700,
                      maxWidth: 260,
                      height: 30,
                    }}
                  >
                    {festivals.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div style={{ fontWeight: 700, fontSize: 14, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {festival?.name || 'FestivalFlow Operations'}
                  </div>
                )}

                {role === 'ROLE_ADMIN' && (
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => setNewEventOpen(true)}
                    style={{ height: 28, padding: '0 10px', fontSize: 11.5 }}
                  >
                    <CalendarPlus size={13} /> New Event
                  </button>
                )}
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 7, marginTop: 2 }}>
                <LivePulse color={backendOnline ? '#c8ff5a' : '#fb7185'} size={7} active={backendOnline} />
                <span>{backendOnline ? `${roleLabel} • Live` : 'Server Disconnected'}</span>
              </div>
            </div>
          </div>

          <div className="topbar-right">
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open quick navigation (Cmd+K)"
              style={{ gap: 6, color: '#cbd5e1' }}
            >
              <Command size={13} color={roleColor} />
              <span className="mono" style={{ fontSize: 11 }}>⌘K</span>
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setScheme((p) => (p === 'dark' ? 'light' : 'dark'))}
              aria-label="Toggle theme"
            >
              {scheme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>
            <div className="badge badge-neutral" style={{ padding: '5px 11px', gap: 6 }}>
              <User size={13} color={roleColor} />
              <span>{user?.fullName || user?.username}</span>
            </div>
          </div>
        </header>

        <main className="page-content">
          {loading ? (
            <div style={{ display: 'grid', gap: 18 }}>
              <div className="noc-glass-card" style={{ height: 110 }}>
                <div className="skeleton-block" style={{ height: 22, width: '42%', marginBottom: 12 }} />
                <div className="skeleton-block" style={{ height: 14, width: '68%' }} />
              </div>
              <div className="noc-kpi-grid">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="noc-glass-card" style={{ height: 126 }}>
                    <div className="skeleton-block" style={{ height: 12, width: '58%', marginBottom: 14 }} />
                    <div className="skeleton-block" style={{ height: 28, width: '46%' }} />
                  </div>
                ))}
              </div>
              <div className="grid-2">
                <div className="noc-glass-card" style={{ height: 260 }}>
                  <div className="skeleton-block" style={{ height: '100%', width: '100%' }} />
                </div>
                <div className="noc-glass-card" style={{ height: 260 }}>
                  <div className="skeleton-block" style={{ height: '100%', width: '100%' }} />
                </div>
              </div>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              >
                <Outlet />
              </motion.div>
            </AnimatePresence>
          )}
        </main>
      </div>

      <CreateEventModal
        open={newEventOpen}
        onClose={() => setNewEventOpen(false)}
        onCreated={() => navigate('/admin/volunteers?invite=1')}
      />
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        items={navItems}
        accentColor={roleColor}
      />
    </div>
  );
}

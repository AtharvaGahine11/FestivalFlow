import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Users, CalendarClock, Sparkles, ClipboardCheck, ShieldCheck } from 'lucide-react';
import CinematicHero from '../components/CinematicHero';
import SectionReveal from '../components/SectionReveal';
import MagneticButton from '../components/MagneticButton';
import AnimatedCounter from '../components/AnimatedCounter';

export default function LandingPage() {
  return (
    <div style={{ minHeight: '100vh', background: '#06070b', color: '#f5f7ff', position: 'relative' }}>
      <div className="grain-overlay" />

      <CinematicHero />

      {/* Editorial Introduction Section */}
      <section
        id="experience"
        style={{
          maxWidth: 1200,
          margin: '0 auto',
          padding: '96px 28px 64px',
          position: 'relative',
          zIndex: 2,
        }}
      >
        <SectionReveal>
          <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#c4ff3e', marginBottom: 18 }}>
            01 / THE HUMAN ENGINE OF LIVE EVENTS
          </div>
          <h2
            style={{
              fontSize: 'clamp(32px, 5.4vw, 68px)',
              lineHeight: 0.98,
              margin: '0 0 28px',
              textTransform: 'uppercase',
              letterSpacing: '-0.03em',
            }}
          >
            EVERY GREAT EVENT
            <br />
            STARTS WITH <span style={{ color: '#a855f7' }}>GREAT PEOPLE.</span>
          </h2>
          <div className="grid-2" style={{ gap: 36, alignItems: 'start' }}>
            <p style={{ fontSize: 17, color: '#9ca3af', lineHeight: 1.7, margin: 0 }}>
              Behind every unforgettable stage cue, seamless registration desk, and energized crowd stands a
              coordinated team of volunteers. When the right person is in the right role, the entire festival
              comes alive.
            </p>
            <p style={{ fontSize: 15.5, color: '#9ca3af', lineHeight: 1.7, margin: 0 }}>
              FESTIVALFLOW replaces messy spreadsheets with a unified festival operations control room — giving
              organizers instant clarity over volunteer profiles, shift readiness, team coverage, and optimal
              assignments.
            </p>
          </div>
        </SectionReveal>
      </section>

      {/* Asymmetrical Feature Showcase */}
      <section style={{ maxWidth: 1200, margin: '0 auto', padding: '24px 28px 84px', position: 'relative', zIndex: 2 }}>
        <SectionReveal>
          <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#a855f7', marginBottom: 24 }}>
            02 / BUILT FOR FESTIVAL COMMAND
          </div>
        </SectionReveal>

        <div className="grid-2" style={{ gap: 20, marginBottom: 20 }}>
          <SectionReveal delay={0.05}>
            <div
              className="card card-interactive"
              style={{
                minHeight: 250,
                background: 'linear-gradient(145deg, #111424, #0a0c14)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div className="badge badge-violet" style={{ alignSelf: 'flex-start' }}>
                <Users size={13} /> Volunteer Management
              </div>
              <div>
                <h3 style={{ fontSize: 26, margin: '0 0 8px' }}>Profiles, Skills &amp; Readiness</h3>
                <p style={{ margin: 0, color: '#9ca3af', fontSize: 14.5 }}>
                  Rich volunteer directories with slide-over profile drawers, experience tiers, shift availability, and
                  real-time team placement.
                </p>
              </div>
            </div>
          </SectionReveal>

          <SectionReveal delay={0.12}>
            <div
              className="card card-interactive"
              style={{
                minHeight: 250,
                background: 'linear-gradient(145deg, #141026, #0a0c14)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div className="badge badge-lime" style={{ alignSelf: 'flex-start' }}>
                <Sparkles size={13} /> Smart Allocation
              </div>
              <div>
                <h3 style={{ fontSize: 26, margin: '0 0 8px' }}>One-Click Optimal Staffing</h3>
                <p style={{ margin: 0, color: '#9ca3af', fontSize: 14.5 }}>
                  Match volunteers to mandatory and optional activity teams based on compatibility and restrictions —
                  powered by our Java optimization engine.
                </p>
              </div>
            </div>
          </SectionReveal>
        </div>

        <div className="grid-3" style={{ gap: 20 }}>
          <SectionReveal delay={0.08}>
            <div className="card card-interactive" style={{ background: '#0c0e16' }}>
              <CalendarClock size={22} color="#38bdf8" style={{ marginBottom: 14 }} />
              <h4 style={{ fontSize: 18, margin: '0 0 6px' }}>Activity Coordination</h4>
              <p style={{ margin: 0, fontSize: 13.5, color: '#9ca3af' }}>
                Organize stage ops, registration, hospitality, and tech support with clear schedules and locations.
              </p>
            </div>
          </SectionReveal>

          <SectionReveal delay={0.14}>
            <div className="card card-interactive" style={{ background: '#0c0e16' }}>
              <ClipboardCheck size={22} color="#10b981" style={{ marginBottom: 14 }} />
              <h4 style={{ fontSize: 18, margin: '0 0 6px' }}>Attendance Management</h4>
              <p style={{ margin: 0, fontSize: 13.5, color: '#9ca3af' }}>
                Track live check-ins on event day so coordinators always know who is on-site and ready.
              </p>
            </div>
          </SectionReveal>

          <SectionReveal delay={0.2}>
            <div className="card card-interactive" style={{ background: '#0c0e16' }}>
              <ShieldCheck size={22} color="#f59e0b" style={{ marginBottom: 14 }} />
              <h4 style={{ fontSize: 18, margin: '0 0 6px' }}>Team Organization</h4>
              <p style={{ margin: 0, fontSize: 13.5, color: '#9ca3af' }}>
                Spot open slots instantly, manage reserve volunteers, and export clean team rosters in seconds.
              </p>
            </div>
          </SectionReveal>
        </div>
      </section>

      {/* Full-Width Atmospheric Stats Band */}
      <section
        style={{
          borderTop: '1px solid rgba(255,255,255,0.07)',
          borderBottom: '1px solid rgba(255,255,255,0.07)',
          background: 'radial-gradient(circle at 50% 50%, rgba(139, 92, 246, 0.16), rgba(6, 7, 11, 0.98) 70%)',
          padding: '64px 28px',
          position: 'relative',
          zIndex: 2,
        }}
      >
        <div style={{ maxWidth: 1200, margin: '0 auto' }} className="grid-3">
          <SectionReveal>
            <div style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#9ca3af' }}>
              Operational Precision
            </div>
            <div className="display-font" style={{ fontSize: 52, fontWeight: 800, color: '#c4ff3e' }}>
              <AnimatedCounter value={100} suffix="%" />
            </div>
            <div style={{ fontSize: 14, color: '#d1d5db' }}>Mandatory team coverage verified</div>
          </SectionReveal>

          <SectionReveal delay={0.1}>
            <div style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#9ca3af' }}>
              Core Festival Teams
            </div>
            <div className="display-font" style={{ fontSize: 52, fontWeight: 800, color: '#ffffff' }}>
              <AnimatedCounter value={8} suffix="+" />
            </div>
            <div style={{ fontSize: 14, color: '#d1d5db' }}>Ready-to-staff operational units</div>
          </SectionReveal>

          <SectionReveal delay={0.2}>
            <div style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#9ca3af' }}>
              Roster Turnaround
            </div>
            <div className="display-font" style={{ fontSize: 52, fontWeight: 800, color: '#a855f7' }}>
              &lt; <AnimatedCounter value={5} suffix="ms" />
            </div>
            <div style={{ fontSize: 14, color: '#d1d5db' }}>Instant Java backend allocation</div>
          </SectionReveal>
        </div>
      </section>

      {/* Final CTA */}
      <section style={{ maxWidth: 1100, margin: '0 auto', padding: '96px 28px', textAlign: 'center', position: 'relative', zIndex: 2 }}>
        <SectionReveal>
          <h2
            style={{
              fontSize: 'clamp(34px, 6vw, 76px)',
              lineHeight: 0.98,
              margin: '0 0 28px',
              textTransform: 'uppercase',
              letterSpacing: '-0.03em',
            }}
          >
            LET&apos;S MAKE EVERY
            <br />
            <span style={{ color: '#c4ff3e' }}>EVENT COUNT.</span>
          </h2>
          <Link to="/login">
            <MagneticButton className="btn btn-primary" style={{ padding: '16px 32px', fontSize: 15, letterSpacing: '0.04em' }}>
              OPEN YOUR FESTIVAL DASHBOARD <ArrowRight size={17} />
            </MagneticButton>
          </Link>
        </SectionReveal>
      </section>

      <footer
        style={{
          borderTop: '1px solid rgba(255,255,255,0.07)',
          padding: '24px 32px',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
          fontSize: 12.5,
          color: '#6b7280',
          position: 'relative',
          zIndex: 2,
        }}
      >
        <span>FESTIVALFLOW • Where Every Moment Finds Its People</span>
        <div style={{ display: 'flex', gap: 18 }}>
          <Link to="/dashboard" style={{ color: '#9ca3af' }}>Organizer Dashboard</Link>
        </div>
      </footer>
    </div>
  );
}

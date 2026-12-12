import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, ChevronDown, Sparkles } from 'lucide-react';
import MagneticButton from './MagneticButton';

export default function CinematicHero() {
  const prefersReduced = useReducedMotion();
  const [cursor, setCursor] = useState({ x: 50, y: 35 });
  const { scrollY } = useScroll();
  const parallaxY = useTransform(scrollY, [0, 500], [0, prefersReduced ? 0 : 90]);

  const handleMouseMove = (e) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setCursor({ x, y });
  };

  return (
    <section
      onMouseMove={handleMouseMove}
      style={{
        position: 'relative',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        overflow: 'hidden',
        background: '#06070b',
        color: '#f5f7ff',
      }}
    >
      {/* Cursor-reactive stage spotlight */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background: `radial-gradient(620px circle at ${cursor.x}% ${cursor.y}%, rgba(139, 92, 246, 0.22), transparent 65%)`,
          transition: 'background 0.15s ease-out',
        }}
      />

      {/* Stage Light Beams */}
      <motion.div
        style={{
          position: 'absolute',
          top: '-25%',
          left: '12%',
          width: '44vw',
          height: '120vh',
          background: 'linear-gradient(180deg, rgba(168, 85, 247, 0.22) 0%, rgba(56, 189, 248, 0.04) 60%, transparent 100%)',
          transform: 'rotate(-18deg)',
          filter: 'blur(36px)',
          pointerEvents: 'none',
        }}
        animate={prefersReduced ? undefined : { opacity: [0.55, 0.85, 0.55] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        style={{
          position: 'absolute',
          top: '-25%',
          right: '8%',
          width: '38vw',
          height: '120vh',
          background: 'linear-gradient(180deg, rgba(196, 255, 62, 0.12) 0%, rgba(139, 92, 246, 0.05) 60%, transparent 100%)',
          transform: 'rotate(20deg)',
          filter: 'blur(40px)',
          pointerEvents: 'none',
        }}
        animate={prefersReduced ? undefined : { opacity: [0.45, 0.78, 0.45] }}
        transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
      />

      {/* Floating light particles */}
      {!prefersReduced &&
        [
          { left: '16%', top: '28%', size: 5, color: '#c4ff3e', dur: 6 },
          { left: '78%', top: '24%', size: 6, color: '#a855f7', dur: 7.5 },
          { left: '64%', top: '58%', size: 4, color: '#38bdf8', dur: 5.5 },
          { left: '28%', top: '65%', size: 4, color: '#f59e0b', dur: 8 },
        ].map((p, idx) => (
          <motion.span
            key={idx}
            style={{
              position: 'absolute',
              left: p.left,
              top: p.top,
              width: p.size,
              height: p.size,
              borderRadius: '50%',
              background: p.color,
              boxShadow: `0 0 14px ${p.color}`,
              pointerEvents: 'none',
            }}
            animate={{ y: [-12, 14, -12], opacity: [0.35, 0.9, 0.35] }}
            transition={{ duration: p.dur, repeat: Infinity, ease: 'easeInOut' }}
          />
        ))}

      {/* Top Navigation Bar */}
      <header
        style={{
          position: 'relative',
          zIndex: 10,
          padding: '20px 32px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          backdropFilter: 'blur(12px)',
          background: 'rgba(6, 7, 11, 0.45)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="brand-mark" style={{ background: 'transparent', padding: 0, overflow: 'hidden' }}>
            <img src="/logo.png" alt="FestivalFlow logo" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
          </div>
          <div>
            <div className="brand-title" style={{ color: '#fff', display: 'flex', alignItems: 'center', gap: 8 }}>
              FESTIVALFLOW
              <span
                className="font-condensed"
                style={{
                  fontSize: 12,
                  padding: '2px 7px',
                  borderRadius: 6,
                  background: 'rgba(139, 92, 246, 0.2)',
                  border: '1px solid rgba(168, 85, 247, 0.45)',
                  color: '#c4ff3e',
                  letterSpacing: '0.1em',
                }}
              >
                AFTER DARK
              </span>
            </div>
            <div style={{ fontSize: 11, color: '#9ca3af', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              Own The Night. Run The Show.
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Link to="/login">
            <MagneticButton className="btn btn-primary btn-sm">
              Enter Control Room <ArrowRight size={14} />
            </MagneticButton>
          </Link>
        </div>
      </header>

      {/* Center Editorial Hero */}
      <motion.div
        style={{
          position: 'relative',
          zIndex: 10,
          maxWidth: 1200,
          width: '100%',
          margin: '0 auto',
          padding: '48px 28px',
          y: parallaxY,
        }}
      >
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '6px 14px',
            borderRadius: 999,
            background: 'rgba(139, 92, 246, 0.16)',
            border: '1px solid rgba(168, 85, 247, 0.35)',
            fontSize: 12,
            fontWeight: 600,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: '#d8b4fe',
            marginBottom: 22,
          }}
        >
          <Sparkles size={13} color="#c4ff3e" />
          FESTIVALFLOW — AFTER DARK EDITION · OWN THE NIGHT. RUN THE SHOW.
        </motion.div>

        <h1
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(36px, 8.2vw, 108px)',
            lineHeight: 0.96,
            fontWeight: 800,
            margin: '0 0 26px',
            letterSpacing: '-0.025em',
            textTransform: 'uppercase',
            filter: 'drop-shadow(0 0 36px rgba(139, 92, 246, 0.24))',
            transform: prefersReduced
              ? 'none'
              : `translate3d(${((cursor.x - 50) * 0.08).toFixed(2)}px, ${((cursor.y - 35) * 0.08).toFixed(2)}px, 0)`,
            transition: 'transform 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {[
            {
              key: 'line-1',
              content: 'THE PEOPLE',
              style: {
                color: '#ffffff',
                textShadow: '0 6px 34px rgba(139, 92, 246, 0.28)',
              },
            },
            {
              key: 'line-2',
              content: 'BEHIND THE',
              className: 'ff-hero-headline-grad',
              style: {
                backgroundImage:
                  'linear-gradient(105deg, #ffffff 0%, #f5f3ff 36%, #ddd6fe 68%, #c4b5fd 100%)',
              },
            },
            {
              key: 'line-3',
              content: (
                <>
                  <span
                    className="ff-hero-headline-grad"
                    style={{
                      backgroundImage:
                        'linear-gradient(105deg, #e9d5ff 0%, #c4b5fd 35%, #a855f7 72%, #7c3aed 100%)',
                    }}
                  >
                    EXPERIENCE
                  </span>
                  <span
                    style={{
                      color: '#c4ff3e',
                      WebkitTextFillColor: '#c4ff3e',
                      textShadow: '0 0 22px rgba(196, 255, 62, 0.72)',
                    }}
                  >
                    .
                  </span>
                </>
              ),
            },
          ].map((item, i) => (
            <span key={item.key} style={{ display: 'block' }}>
              <motion.span
                className={item.className}
                initial={
                  prefersReduced
                    ? false
                    : { opacity: 0, y: 20, filter: 'blur(8px)' }
                }
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{
                  duration: prefersReduced ? 0 : 0.72,
                  delay: prefersReduced ? 0 : i * 0.12,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{
                  display: 'block',
                  whiteSpace: 'nowrap',
                  ...item.style,
                }}
              >
                {item.content}
              </motion.span>
            </span>
          ))}
        </h1>

        <motion.p
          initial={prefersReduced ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.35 }}
          style={{
            fontSize: 'clamp(15px, 1.8vw, 19px)',
            color: '#a1a1aa',
            maxWidth: 580,
            margin: '0 0 34px',
            lineHeight: 1.6,
          }}
        >
          Orchestrate volunteers, stage teams, attendance, and optimal shift staffing in one
          cinematic event command platform built for live festivals.
        </motion.p>

        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.45 }}
          style={{ display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'center' }}
        >
          <Link to="/login">
            <MagneticButton className="btn btn-lime" style={{ padding: '14px 26px', fontSize: 14, letterSpacing: '0.04em' }}>
              ENTER FESTIVALFLOW <ArrowRight size={16} />
            </MagneticButton>
          </Link>
          <a
            href="#experience"
            className="btn"
            style={{
              padding: '14px 24px',
              fontSize: 14,
              background: 'rgba(255,255,255,0.05)',
              borderColor: 'rgba(255,255,255,0.18)',
              color: '#f5f7ff',
            }}
          >
            EXPLORE THE EXPERIENCE
          </a>
        </motion.div>
      </motion.div>

      {/* Crowd Silhouette Horizon + Scroll Indicator */}
      <div style={{ position: 'relative', zIndex: 8, paddingBottom: 18, textAlign: 'center' }}>
        <motion.a
          href="#experience"
          animate={prefersReduced ? undefined : { y: [0, 6, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          style={{
            display: 'inline-flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 4,
            fontSize: 11,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: '#9ca3af',
          }}
        >
          <span>Scroll to explore</span>
          <ChevronDown size={16} />
        </motion.a>
      </div>

      {/* Atmospheric Crowd / Stage Horizon SVG */}
      <svg
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          width: '100%',
          height: 86,
          pointerEvents: 'none',
          opacity: 0.55,
        }}
      >
        <path
          fill="#0c0e16"
          d="M0,120 L0,88 C60,72 90,94 140,82 C190,70 220,96 280,84 C340,72 390,90 450,76 C510,62 560,92 620,80 C680,68 740,88 800,74 C860,60 920,90 980,78 C1040,66 1100,88 1160,76 C1220,64 1290,92 1360,78 L1440,84 L1440,120 Z"
        />
      </svg>
    </section>
  );
}

import React, { useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export default function CinematicIntro({ onComplete }) {
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced) {
      onComplete();
      return;
    }
    const timer = setTimeout(() => {
      onComplete();
    }, 1350);
    return () => clearTimeout(timer);
  }, [onComplete, prefersReduced]);

  if (prefersReduced) return null;

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.03 }}
      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        background: '#06070b',
        display: 'grid',
        placeItems: 'center',
        overflow: 'hidden',
      }}
      aria-label="FestivalFlow intro sequence"
    >
      <div className="grain-overlay" />

      {/* Soft violet & electric-blue ambient illumination */}
      <motion.div
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 1, scale: 1.05 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        style={{
          position: 'absolute',
          width: '62vw',
          height: '62vw',
          maxWidth: 680,
          maxHeight: 680,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(139, 92, 246, 0.34) 0%, rgba(56, 189, 248, 0.16) 45%, transparent 72%)',
          filter: 'blur(52px)',
          pointerEvents: 'none',
        }}
      />

      {/* Subtle stage light beams */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.65 }}
        transition={{ duration: 0.7, delay: 0.1 }}
        style={{
          position: 'absolute',
          top: '-30%',
          left: '26%',
          width: '28vw',
          height: '130vh',
          background: 'linear-gradient(180deg, rgba(168, 85, 247, 0.22), transparent 72%)',
          transform: 'rotate(-16deg)',
          filter: 'blur(34px)',
          pointerEvents: 'none',
        }}
      />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.45 }}
        transition={{ duration: 0.7, delay: 0.18 }}
        style={{
          position: 'absolute',
          top: '-30%',
          right: '24%',
          width: '22vw',
          height: '130vh',
          background: 'linear-gradient(180deg, rgba(56, 189, 248, 0.18), transparent 72%)',
          transform: 'rotate(18deg)',
          filter: 'blur(36px)',
          pointerEvents: 'none',
        }}
      />

      {/* Floating light particles */}
      {[
        { left: '22%', top: '34%', color: '#c4ff3e', delay: 0.12 },
        { left: '74%', top: '30%', color: '#a855f7', delay: 0.2 },
        { left: '66%', top: '66%', color: '#38bdf8', delay: 0.25 },
        { left: '30%', top: '68%', color: '#8b5cf6', delay: 0.18 },
      ].map((p, idx) => (
        <motion.span
          key={idx}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: [0, 0.9, 0.4], y: -10 }}
          transition={{ duration: 1.1, delay: p.delay, ease: 'easeOut' }}
          style={{
            position: 'absolute',
            left: p.left,
            top: p.top,
            width: 5,
            height: 5,
            borderRadius: '50%',
            background: p.color,
            boxShadow: `0 0 14px ${p.color}`,
            pointerEvents: 'none',
          }}
        />
      ))}

      {/* Center Logo + Light Sweep + Tagline */}
      <div style={{ position: 'relative', textAlign: 'center', padding: '0 24px', zIndex: 2 }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.88 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.65, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          style={{
            position: 'relative',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 14,
            overflow: 'hidden',
            padding: '10px 18px',
            borderRadius: 16,
          }}
        >
          <div
            className="brand-mark"
            style={{ width: 48, height: 48, borderRadius: 13, background: 'transparent', padding: 0, overflow: 'hidden' }}
          >
            <img src="/logo.png" alt="FestivalFlow logo" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
          </div>
          <span
            className="display-font"
            style={{
              fontSize: 'clamp(28px, 4.5vw, 46px)',
              fontWeight: 800,
              letterSpacing: '0.14em',
              color: '#ffffff',
            }}
          >
            FESTIVALFLOW
          </span>

          {/* Animated light sweep across the logo */}
          <motion.div
            initial={{ x: '-130%' }}
            animate={{ x: '230%' }}
            transition={{ duration: 0.72, delay: 0.42, ease: [0.22, 1, 0.36, 1] }}
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              width: '45%',
              background:
                'linear-gradient(110deg, transparent 20%, rgba(255, 255, 255, 0.48) 50%, transparent 80%)',
              pointerEvents: 'none',
            }}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.38, ease: [0.22, 1, 0.36, 1] }}
          style={{
            marginTop: 12,
            fontSize: 12,
            fontWeight: 600,
            letterSpacing: '0.22em',
            textTransform: 'uppercase',
            color: '#c4b5fd',
          }}
        >
          WHERE EVERY MOMENT FINDS ITS PEOPLE.
        </motion.div>
      </div>

      {/* Skip Intro Button */}
      <motion.button
        type="button"
        onClick={onComplete}
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.85 }}
        transition={{ delay: 0.2 }}
        whileHover={{ opacity: 1 }}
        style={{
          position: 'absolute',
          bottom: 28,
          right: 28,
          padding: '7px 14px',
          borderRadius: 999,
          background: 'rgba(255, 255, 255, 0.06)',
          border: '1px solid rgba(255, 255, 255, 0.16)',
          color: '#d1d5db',
          fontSize: 11.5,
          fontWeight: 600,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          cursor: 'pointer',
          zIndex: 5,
        }}
      >
        Skip Intro →
      </motion.button>
    </motion.div>
  );
}

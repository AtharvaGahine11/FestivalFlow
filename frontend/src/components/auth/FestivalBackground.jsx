import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export default function FestivalBackground({ children }) {
  const prefersReduced = useReducedMotion();
  const [cursor, setCursor] = useState({ x: 35, y: 35 });

  const handleMouseMove = (e) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setCursor({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      style={{
        minHeight: '100vh',
        background: '#06070b',
        color: '#f5f7ff',
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div className="grain-overlay" />

      {/* Cursor-reactive spotlight */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background: `radial-gradient(640px circle at ${cursor.x}% ${cursor.y}%, rgba(139, 92, 246, 0.2), transparent 65%)`,
          transition: 'background 0.15s ease-out',
        }}
      />

      {/* Slowly moving violet & blue ambient gradient orbs */}
      <motion.div
        animate={
          prefersReduced
            ? undefined
            : { x: [0, 36, -18, 0], y: [0, -24, 18, 0], scale: [1, 1.08, 0.96, 1] }
        }
        transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          position: 'absolute',
          top: '-14%',
          left: '-8%',
          width: '48vw',
          height: '48vw',
          maxWidth: 640,
          maxHeight: 640,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(139, 92, 246, 0.26), transparent 68%)',
          filter: 'blur(48px)',
          pointerEvents: 'none',
        }}
      />

      <motion.div
        animate={
          prefersReduced
            ? undefined
            : { x: [0, -28, 22, 0], y: [0, 26, -16, 0] }
        }
        transition={{ duration: 19, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          position: 'absolute',
          bottom: '-18%',
          right: '-10%',
          width: '44vw',
          height: '44vw',
          maxWidth: 580,
          maxHeight: 580,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(56, 189, 248, 0.14), rgba(196, 255, 62, 0.06) 45%, transparent 72%)',
          filter: 'blur(52px)',
          pointerEvents: 'none',
        }}
      />

      {/* Atmospheric stage beam */}
      <motion.div
        animate={prefersReduced ? undefined : { opacity: [0.35, 0.65, 0.35] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          position: 'absolute',
          top: '-25%',
          left: '24%',
          width: '30vw',
          height: '120vh',
          background: 'linear-gradient(180deg, rgba(168, 85, 247, 0.18) 0%, transparent 72%)',
          transform: 'rotate(-16deg)',
          filter: 'blur(34px)',
          pointerEvents: 'none',
        }}
      />

      {/* Subtle floating light particles */}
      {!prefersReduced &&
        [
          { left: '14%', top: '24%', size: 4, color: '#c4ff3e', dur: 6.5 },
          { left: '42%', top: '76%', size: 5, color: '#a855f7', dur: 8 },
          { left: '84%', top: '20%', size: 4, color: '#38bdf8', dur: 7 },
        ].map((p, i) => (
          <motion.span
            key={i}
            animate={{ y: [-10, 12, -10], opacity: [0.3, 0.85, 0.3] }}
            transition={{ duration: p.dur, repeat: Infinity, ease: 'easeInOut' }}
            style={{
              position: 'absolute',
              left: p.left,
              top: p.top,
              width: p.size,
              height: p.size,
              borderRadius: '50%',
              background: p.color,
              boxShadow: `0 0 12px ${p.color}`,
              pointerEvents: 'none',
            }}
          />
        ))}

      <div style={{ position: 'relative', zIndex: 2, flex: 1, display: 'flex', flexDirection: 'column' }}>
        {children}
      </div>
    </div>
  );
}

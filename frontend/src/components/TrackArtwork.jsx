import React from 'react';
import { motion } from 'framer-motion';

export default function TrackArtwork({ mode = 'HYPE', size = 56, isPlaying = false, reducedMotion = false, sectionName = '' }) {
  const isMarathi = mode === 'MARATHI';
  const primary = isMarathi ? '#f97316' : '#dc2626';
  const secondary = isMarathi ? '#fbbf24' : '#8b5cf6';

  return (
    <motion.div
      animate={
        isPlaying && !reducedMotion
          ? {
              scale: [1, 1.035, 1],
              boxShadow: [
                `0 0 14px ${primary}38`,
                `0 0 26px ${secondary}55`,
                `0 0 14px ${primary}38`,
              ],
            }
          : { scale: 1, boxShadow: `0 6px 18px rgba(0,0,0,0.45)` }
      }
      transition={{ duration: isMarathi ? 0.9 : 0.72, repeat: isPlaying && !reducedMotion ? Infinity : 0, ease: 'easeInOut' }}
      style={{
        width: size,
        height: size,
        borderRadius: Math.max(10, Math.round(size * 0.2)),
        position: 'relative',
        overflow: 'hidden',
        flexShrink: 0,
        border: `1px solid ${isMarathi ? 'rgba(251, 191, 36, 0.4)' : 'rgba(139, 92, 246, 0.4)'}`,
        background: isMarathi
          ? 'radial-gradient(circle at 30% 25%, rgba(249, 115, 22, 0.42), #140b04 72%)'
          : 'radial-gradient(circle at 70% 20%, rgba(220, 38, 38, 0.36), #09080f 70%)',
        display: 'grid',
        placeItems: 'center',
      }}
    >
      {isMarathi ? (
        <svg viewBox="0 0 80 80" width={size} height={size} style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <linearGradient id="saffronGold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#fbbf24" />
            </linearGradient>
          </defs>
          {/* Traditional geometric mandala rings */}
          <circle cx="40" cy="40" r="30" fill="none" stroke="url(#saffronGold)" strokeOpacity="0.28" strokeWidth="1.2" strokeDasharray="3 3" />
          <circle cx="40" cy="40" r="21" fill="none" stroke="#fbbf24" strokeOpacity="0.4" strokeWidth="1" />
          {/* Stylized Dhol barrel + drumsticks */}
          <rect x="24" y="30" width="32" height="20" rx="6" fill="rgba(249,115,22,0.22)" stroke="url(#saffronGold)" strokeWidth="1.8" />
          <path d="M29 30 L35 50 M37 30 L43 50 M45 30 L51 50" stroke="#fbbf24" strokeOpacity="0.7" strokeWidth="1.4" />
          <line x1="20" y1="22" x2="36" y2="34" stroke="#fde68a" strokeWidth="2" strokeLinecap="round" />
          <line x1="60" y1="22" x2="44" y2="34" stroke="#fde68a" strokeWidth="2" strokeLinecap="round" />
        </svg>
      ) : (
        <svg viewBox="0 0 80 80" width={size} height={size} style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <linearGradient id="hypeChrome" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#dc2626" />
              <stop offset="50%" stopColor="#e2e8f0" />
              <stop offset="100%" stopColor="#8b5cf6" />
            </linearGradient>
          </defs>
          {/* Underground stage beams */}
          <polygon points="10,0 32,0 50,80 28,80" fill="rgba(139,92,246,0.16)" />
          <polygon points="52,0 72,0 48,80 30,80" fill="rgba(220,38,38,0.18)" />
          {/* Chrome / Neon waveform emblem */}
          <circle cx="40" cy="40" r="24" fill="none" stroke="url(#hypeChrome)" strokeWidth="1.5" strokeOpacity="0.65" />
          <path d="M22 42 L30 28 L37 50 L44 22 L51 46 L58 36" fill="none" stroke="#e2e8f0" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}

      {/* Playing circular ring indicator */}
      {isPlaying && (
        <span
          style={{
            position: 'absolute',
            inset: 3,
            borderRadius: Math.max(8, Math.round(size * 0.16)),
            border: `1.5px solid ${secondary}`,
            opacity: 0.6,
            pointerEvents: 'none',
          }}
        />
      )}

      {size >= 96 && (
        <span
          style={{
            position: 'absolute',
            bottom: 6,
            left: 6,
            right: 6,
            textAlign: 'center',
            fontSize: 9,
            fontWeight: 800,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color: isMarathi ? '#fde68a' : '#e2e8f0',
            background: 'rgba(0,0,0,0.62)',
            borderRadius: 6,
            padding: '2px 4px',
          }}
        >
          {isMarathi && sectionName ? sectionName : isMarathi ? 'DHOL-TASHA' : 'AFTER DARK'}
        </span>
      )}
    </motion.div>
  );
}

import React from 'react';
import { motion } from 'framer-motion';
import { Flame, Sparkles, Check } from 'lucide-react';
import { useAudio } from '../hooks/AudioContext';
import TrackArtwork from './TrackArtwork';

export default function MusicModeSwitcher({ compact = false }) {
  const { mode, modes, isPlaying, isTransitioning, reducedMotion, switchMode } = useAudio();

  const cards = [
    {
      info: modes.HYPE,
      badge: 'UNDERGROUND TRAP / DRILL',
      icon: Flame,
      bg: 'linear-gradient(145deg, rgba(220, 38, 38, 0.16), rgba(139, 92, 246, 0.14) 55%, rgba(9, 8, 15, 0.96))',
      borderActive: 'rgba(139, 92, 246, 0.65)',
      glow: '0 12px 32px rgba(220, 38, 38, 0.18), 0 0 24px rgba(139, 92, 246, 0.2)',
      accent: '#dc2626',
      secondary: '#c4b5fd',
    },
    {
      info: modes.MARATHI,
      badge: 'GANPATI DHOL-TASHA PATHAK',
      icon: Sparkles,
      bg: 'linear-gradient(145deg, rgba(249, 115, 22, 0.2), rgba(251, 191, 36, 0.12) 55%, rgba(17, 12, 7, 0.96))',
      borderActive: 'rgba(251, 191, 36, 0.68)',
      glow: '0 12px 32px rgba(249, 115, 22, 0.2), 0 0 24px rgba(251, 191, 36, 0.18)',
      accent: '#f97316',
      secondary: '#fde68a',
    },
  ];

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: compact ? '1fr 1fr' : 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: compact ? 8 : 14,
        opacity: isTransitioning ? 0.72 : 1,
        transition: 'opacity 180ms ease',
      }}
    >
      {cards.map((c) => {
        const active = mode === c.info.id;
        const Icon = c.icon;
        return (
          <motion.button
            key={c.info.id}
            type="button"
            onClick={() => switchMode(c.info.id)}
            whileHover={reducedMotion ? undefined : { y: -2 }}
            whileTap={reducedMotion ? undefined : { scale: 0.985 }}
            style={{
              textAlign: 'left',
              padding: compact ? '10px 11px' : '16px 18px',
              borderRadius: compact ? 12 : 16,
              background: c.bg,
              border: `1px solid ${active ? c.borderActive : 'rgba(255,255,255,0.1)'}`,
              boxShadow: active ? c.glow : 'none',
              cursor: 'pointer',
              color: '#f5f7ff',
              display: 'flex',
              alignItems: 'center',
              gap: compact ? 10 : 14,
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <TrackArtwork
              mode={c.info.id}
              size={compact ? 40 : 62}
              isPlaying={active && isPlaying}
              reducedMotion={reducedMotion}
            />
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                <span
                  style={{
                    fontSize: compact ? 9.5 : 10.5,
                    fontWeight: 800,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    color: c.secondary,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <Icon size={compact ? 10 : 12} color={c.accent} />
                  {compact ? c.info.shortLabel : c.badge}
                </span>
                {active && (
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 3,
                      fontSize: 10,
                      fontWeight: 700,
                      color: c.secondary,
                      background: 'rgba(255,255,255,0.08)',
                      padding: '2px 7px',
                      borderRadius: 999,
                    }}
                  >
                    <Check size={10} /> Active
                  </span>
                )}
              </div>

              <div
                style={{
                  fontFamily: 'var(--font-condensed)',
                  fontSize: compact ? 16 : 22,
                  letterSpacing: '0.04em',
                  marginTop: 2,
                  lineHeight: 1.05,
                }}
              >
                {c.info.label}
              </div>

              {!compact && (
                <div style={{ fontSize: 12.5, color: 'rgba(245, 247, 255, 0.72)', marginTop: 5, lineHeight: 1.45 }}>
                  {c.info.description}
                </div>
              )}
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}

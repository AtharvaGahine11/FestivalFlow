import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import GlassCard from './GlassCard';
import AnimatedNumber from './AnimatedNumber';
import Sparkline from './Sparkline';

export default function KpiCard({
  label,
  value,
  suffix = '',
  meta,
  hint,
  icon: Icon,
  accentColor = '#8b5cf6',
  delay = 0,
  sparkPoints,
  progressCurrent,
  progressTotal,
}) {
  const prefersReduced = useReducedMotion();
  const isEmptyDash = value === '—' || value === null || value === undefined;
  const showProgress = typeof progressCurrent === 'number' && typeof progressTotal === 'number' && progressTotal > 0;
  const segments = Math.min(10, Math.max(4, progressTotal || 8));
  const filledSegments = showProgress ? Math.round((progressCurrent / progressTotal) * segments) : 0;

  return (
    <GlassCard
      delay={delay}
      accentColor={accentColor}
      style={{ padding: 18, borderRadius: 20 }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
        <span
          style={{
            fontSize: 10.5,
            fontWeight: 700,
            letterSpacing: '0.11em',
            textTransform: 'uppercase',
            color: '#94a3b8',
          }}
        >
          {label}
        </span>
        {Icon && (
          <div
            style={{
              width: 30,
              height: 30,
              borderRadius: 9,
              background: `${accentColor}1a`,
              border: `1px solid ${accentColor}40`,
              display: 'grid',
              placeItems: 'center',
              color: accentColor,
              flexShrink: 0,
            }}
          >
            <Icon size={14} />
          </div>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 10, marginTop: 10 }}>
        <div
          className="display-font"
          style={{
            fontSize: 28,
            fontWeight: 700,
            letterSpacing: '-0.03em',
            lineHeight: 1.05,
            color: isEmptyDash ? '#64748b' : '#f8fafc',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          <AnimatedNumber value={value} />
          {suffix && (
            <span style={{ fontSize: 15, color: '#94a3b8', fontWeight: 600, marginLeft: 4 }}>
              {suffix}
            </span>
          )}
        </div>
        <Sparkline
          points={sparkPoints || [12, 16, 14, 21, 19, 25, 23]}
          color={accentColor}
          width={74}
          height={24}
        />
      </div>

      {showProgress && (
        <div
          style={{ display: 'grid', gridTemplateColumns: `repeat(${segments}, 1fr)`, gap: 4, marginTop: 12 }}
          aria-label={`${progressCurrent} of ${progressTotal}`}
        >
          {Array.from({ length: segments }).map((_, idx) => {
            const active = idx < filledSegments;
            return (
              <motion.span
                key={idx}
                initial={prefersReduced ? false : { scaleX: 0, opacity: 0.4 }}
                animate={{ scaleX: 1, opacity: 1 }}
                transition={{ duration: prefersReduced ? 0 : 0.35, delay: prefersReduced ? 0 : idx * 0.04 }}
                style={{
                  height: 4,
                  borderRadius: 999,
                  transformOrigin: 'left',
                  background: active ? accentColor : 'rgba(255, 255, 255, 0.09)',
                  boxShadow: active ? `0 0 8px ${accentColor}55` : 'none',
                }}
              />
            );
          })}
        </div>
      )}

      {(meta || (isEmptyDash && hint)) && (
        <div
          style={{
            marginTop: 10,
            fontSize: 12,
            color: isEmptyDash && hint ? accentColor : '#94a3b8',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          {isEmptyDash && hint ? (
            <motion.span
              animate={prefersReduced ? undefined : { opacity: [0.65, 1, 0.65] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            >
              {hint}
            </motion.span>
          ) : (
            <span>{meta}</span>
          )}
        </div>
      )}
    </GlassCard>
  );
}

import React, { useId } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export default function Sparkline({
  points = [18, 24, 20, 32, 28, 40, 36],
  color = '#8b5cf6',
  width = 88,
  height = 28,
}) {
  const prefersReduced = useReducedMotion();
  const gradId = useId();
  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = Math.max(1, max - min);

  const coords = points.map((p, idx) => {
    const x = (idx / Math.max(1, points.length - 1)) * (width - 8) + 4;
    const y = height - 4 - ((p - min) / span) * (height - 8);
    return { x, y };
  });

  const d = coords.map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ');
  const last = coords[coords.length - 1];

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true" style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={color} stopOpacity="0.35" />
          <stop offset="100%" stopColor={color} stopOpacity="1" />
        </linearGradient>
      </defs>
      <motion.path
        d={d}
        fill="none"
        stroke={`url(#${gradId})`}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={prefersReduced ? false : { pathLength: 0, opacity: 0.4 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: prefersReduced ? 0 : 0.9, ease: [0.22, 1, 0.36, 1] }}
      />
      {last && (
        <motion.circle
          cx={last.x}
          cy={last.y}
          r="3"
          fill={color}
          animate={prefersReduced ? undefined : { opacity: [0.65, 1, 0.65], scale: [1, 1.3, 1] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          style={{ filter: `drop-shadow(0 0 6px ${color})` }}
        />
      )}
    </svg>
  );
}

import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import AnimatedCounter from './AnimatedCounter';

export default function DashboardStatCard({
  label,
  value,
  meta,
  icon: Icon,
  accentColor = 'var(--accent)',
  delay = 0,
  suffix = '',
}) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      className="stat-card"
      initial={prefersReduced ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
      whileHover={prefersReduced ? undefined : { y: -3 }}
    >
      <div
        style={{
          position: 'absolute',
          top: -28,
          right: -28,
          width: 96,
          height: 96,
          borderRadius: '50%',
          background: accentColor,
          opacity: 0.08,
          filter: 'blur(22px)',
          pointerEvents: 'none',
        }}
      />
      <div className="stat-label" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span>{label}</span>
        {Icon && <Icon size={15} color={accentColor} />}
      </div>
      <div className="stat-value" style={{ color: accentColor === 'var(--text-primary)' ? undefined : accentColor }}>
        <AnimatedCounter value={value} suffix={suffix} />
      </div>
      {meta && <div className="stat-meta">{meta}</div>}
    </motion.div>
  );
}

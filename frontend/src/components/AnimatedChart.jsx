import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export default function AnimatedChart({ title, subtitle, children, height = 250 }) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="card"
    >
      <div className="card-header">
        <div>
          <h3 className="card-title">{title}</h3>
          {subtitle && <p className="card-subtitle">{subtitle}</p>}
        </div>
      </div>
      <div style={{ height }}>{children}</div>
    </motion.div>
  );
}

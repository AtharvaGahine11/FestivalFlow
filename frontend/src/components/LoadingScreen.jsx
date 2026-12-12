import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export default function LoadingScreen({ label = 'Syncing Festival Operations...' }) {
  const prefersReduced = useReducedMotion();

  return (
    <div
      style={{
        minHeight: '45vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 16,
      }}
    >
      <motion.div
        animate={
          prefersReduced
            ? undefined
            : {
                scale: [1, 1.12, 1],
                rotate: [0, 180, 360],
              }
        }
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          width: 44,
          height: 44,
          borderRadius: 12,
          background: 'linear-gradient(135deg, #8b5cf6, #c4ff3e)',
          boxShadow: '0 0 28px rgba(139, 92, 246, 0.45)',
        }}
      />
      <div
        className="display-font"
        style={{
          fontSize: 13,
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          color: 'var(--text-secondary)',
        }}
      >
        {label}
      </div>
    </div>
  );
}

import React from 'react';
import { useReducedMotion } from 'framer-motion';

export default function LivePulse({ color = '#c8ff5a', size = 8, active = true }) {
  const prefersReduced = useReducedMotion();

  return (
    <span
      aria-hidden="true"
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
        flexShrink: 0,
      }}
    >
      {active && !prefersReduced && (
        <span
          className="noc-pulse-ring"
          style={{
            position: 'absolute',
            inset: -3,
            borderRadius: '50%',
            border: `1.5px solid ${color}`,
          }}
        />
      )}
      <span
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          background: color,
          boxShadow: active ? `0 0 10px ${color}` : 'none',
        }}
      />
    </span>
  );
}

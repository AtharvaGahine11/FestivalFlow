import React, { useEffect, useState } from 'react';
import { animate, useReducedMotion } from 'framer-motion';

export default function AnimatedCounter({ value, duration = 0.85, suffix = '' }) {
  const prefersReduced = useReducedMotion();
  const numeric = typeof value === 'number' && !Number.isNaN(value) ? value : null;
  const [display, setDisplay] = useState(numeric ?? 0);

  useEffect(() => {
    if (numeric === null) return;
    if (prefersReduced) {
      setDisplay(numeric);
      return;
    }
    const controls = animate(display, numeric, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [numeric, prefersReduced]);

  if (numeric === null) {
    return <span>{value ?? '—'}</span>;
  }

  return (
    <span>
      {display.toLocaleString()}
      {suffix}
    </span>
  );
}

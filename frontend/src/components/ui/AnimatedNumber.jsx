import React, { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

export default function AnimatedNumber({ value, duration = 700 }) {
  const prefersReduced = useReducedMotion();
  const isNum = typeof value === 'number' && Number.isFinite(value);
  const [display, setDisplay] = useState(() => (isNum ? (prefersReduced ? value : 0) : value));

  useEffect(() => {
    if (!isNum) {
      setDisplay(value);
      return undefined;
    }
    if (prefersReduced) {
      setDisplay(value);
      return undefined;
    }

    let raf = null;
    const start = performance.now();
    const from = 0;

    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(from + (value - from) * eased));
      if (progress < 1) {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => {
      if (raf) cancelAnimationFrame(raf);
    };
  }, [value, isNum, duration, prefersReduced]);

  return (
    <span style={{ fontVariantNumeric: 'tabular-nums' }}>
      {isNum ? display : value}
    </span>
  );
}

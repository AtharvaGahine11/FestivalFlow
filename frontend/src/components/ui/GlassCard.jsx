import React, { useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export default function GlassCard({
  children,
  className = '',
  style = {},
  delay = 0,
  interactive = true,
  accentColor = '#8b5cf6',
  onClick,
}) {
  const prefersReduced = useReducedMotion();
  const cardRef = useRef(null);

  const handlePointerMove = (e) => {
    if (prefersReduced || !cardRef.current) return;
    if (window.matchMedia && !window.matchMedia('(hover: hover)').matches) return;
    const rect = cardRef.current.getBoundingClientRect();
    cardRef.current.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    cardRef.current.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <motion.div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onClick={onClick}
      initial={prefersReduced ? false : { opacity: 0, y: 14, filter: 'blur(6px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{
        duration: prefersReduced ? 0 : 0.48,
        delay: prefersReduced ? 0 : delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={`noc-glass-card ${interactive ? 'noc-glass-interactive' : ''} ${className}`}
      style={{
        '--noc-card-accent': accentColor,
        cursor: onClick ? 'pointer' : undefined,
        ...style,
      }}
    >
      <span className="noc-top-highlight" aria-hidden="true" />
      <span className="noc-spotlight" aria-hidden="true" />
      <div style={{ position: 'relative', zIndex: 1 }}>{children}</div>
    </motion.div>
  );
}

import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export default function AnimatedHeadline({ lines, className = '', style }) {
  const prefersReduced = useReducedMotion();

  return (
    <h1 className={className} style={style}>
      {lines.map((line, i) => (
        <span key={i} style={{ display: 'block', overflow: 'hidden' }}>
          <motion.span
            style={{ display: 'block' }}
            initial={prefersReduced ? false : { y: '105%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{
              duration: 0.72,
              delay: i * 0.11,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </h1>
  );
}

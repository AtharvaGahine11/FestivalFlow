import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Loader2 } from 'lucide-react';

export default function PrimaryLoginButton({ label, loading = false, disabled = false }) {
  const prefersReduced = useReducedMotion();
  const [hovered, setHovered] = useState(false);

  return (
    <motion.button
      type="submit"
      disabled={disabled || loading}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      whileHover={
        prefersReduced || disabled
          ? undefined
          : { y: -1, boxShadow: '0 10px 32px rgba(139, 92, 246, 0.52), 0 0 20px rgba(99, 102, 241, 0.35)' }
      }
      whileTap={prefersReduced || disabled ? undefined : { scale: 0.98 }}
      style={{
        position: 'relative',
        overflow: 'hidden',
        width: '100%',
        padding: '13.5px 20px',
        borderRadius: 12,
        border: '1px solid rgba(196, 181, 253, 0.42)',
        background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 52%, #6366f1 100%)',
        color: '#ffffff',
        fontFamily: 'var(--font-display)',
        fontSize: 13,
        fontWeight: 700,
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
        cursor: disabled || loading ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.6 : 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        boxShadow: '0 6px 24px rgba(139, 92, 246, 0.36)',
        marginTop: 6,
      }}
    >
      {/* Subtle sheen sweep on hover */}
      {!prefersReduced && (
        <motion.span
          aria-hidden="true"
          initial={{ x: '-120%' }}
          animate={{ x: hovered ? '140%' : '-120%' }}
          transition={{ duration: 0.65, ease: 'easeInOut' }}
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(105deg, transparent 30%, rgba(255, 255, 255, 0.24) 50%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />
      )}

      {loading ? (
        <>
          <motion.span
            animate={prefersReduced ? undefined : { rotate: 360 }}
            transition={{ duration: 0.9, repeat: Infinity, ease: 'linear' }}
            style={{ display: 'inline-flex' }}
          >
            <Loader2 size={16} />
          </motion.span>
          <span>AUTHENTICATING...</span>
        </>
      ) : (
        <>
          <span>{label}</span>
          <motion.span
            animate={prefersReduced ? undefined : { x: hovered ? 3 : 0 }}
            transition={{ duration: 0.2 }}
            style={{ display: 'inline-flex' }}
          >
            <ArrowRight size={16} />
          </motion.span>
        </>
      )}
    </motion.button>
  );
}

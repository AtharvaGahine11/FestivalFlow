import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export default function AuthTabs({ mode, onChange }) {
  const prefersReduced = useReducedMotion();
  const tabs = [
    { id: 'login', label: 'SIGN IN' },
    { id: 'register', label: 'REGISTER' },
  ];

  return (
    <div
      role="tablist"
      aria-label="Authentication mode"
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: 4,
        padding: 4,
        borderRadius: 999,
        background: 'rgba(255, 255, 255, 0.045)',
        border: '1px solid rgba(255, 255, 255, 0.09)',
        marginBottom: 20,
      }}
    >
      {tabs.map((tab) => {
        const active = mode === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.id)}
            style={{
              position: 'relative',
              padding: '10px 16px',
              borderRadius: 999,
              border: 'none',
              background: 'transparent',
              color: active ? '#ffffff' : '#94a3b8',
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: '0.1em',
              cursor: 'pointer',
              zIndex: 1,
              transition: 'color 0.2s ease',
            }}
          >
            {active && (
              <motion.span
                layoutId={prefersReduced ? undefined : 'auth-tab-pill'}
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: 999,
                  background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.65), rgba(99, 102, 241, 0.45))',
                  border: '1px solid rgba(196, 181, 253, 0.48)',
                  boxShadow: '0 4px 18px rgba(139, 92, 246, 0.36)',
                  zIndex: -1,
                }}
              />
            )}
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

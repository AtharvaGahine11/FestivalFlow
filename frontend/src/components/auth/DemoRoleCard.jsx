import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Check } from 'lucide-react';

export default function DemoRoleCard({
  roleKey,
  title,
  subtitle,
  description,
  icon: Icon,
  accent,
  selected,
  disabled,
  onSelect,
}) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.button
      type="button"
      disabled={disabled}
      onClick={() => onSelect(roleKey)}
      whileHover={
        prefersReduced || disabled
          ? undefined
          : { y: -1.5, backgroundColor: selected ? `${accent}1c` : 'rgba(255, 255, 255, 0.065)' }
      }
      whileTap={prefersReduced || disabled ? undefined : { scale: 0.99 }}
      style={{
        position: 'relative',
        width: '100%',
        textAlign: 'left',
        padding: '12px 14px',
        borderRadius: 13,
        background: selected ? `${accent}18` : 'rgba(255, 255, 255, 0.035)',
        border: `1px solid ${selected ? accent : 'rgba(255, 255, 255, 0.09)'}`,
        boxShadow: selected ? `0 6px 22px ${accent}2b, inset 0 0 0 1px ${accent}33` : 'none',
        color: '#f8fafc',
        cursor: disabled ? 'not-allowed' : 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        transition: 'border-color 0.2s ease, background-color 0.2s ease, box-shadow 0.2s ease',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            background: `${accent}22`,
            border: `1px solid ${accent}58`,
            display: 'grid',
            placeItems: 'center',
            flexShrink: 0,
          }}
        >
          <Icon size={16} color={accent} />
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              {title}
            </span>
            <span style={{ fontSize: 11.5, color: '#94a3b8' }}>• {subtitle}</span>
          </div>
          <div style={{ fontSize: 11.5, color: '#94a3b8', marginTop: 2 }}>{description}</div>
        </div>
      </div>

      <div
        style={{
          width: 20,
          height: 20,
          borderRadius: '50%',
          border: `1.5px solid ${selected ? accent : 'rgba(255, 255, 255, 0.22)'}`,
          background: selected ? accent : 'transparent',
          color: '#090b12',
          display: 'grid',
          placeItems: 'center',
          flexShrink: 0,
          transition: 'all 0.2s ease',
        }}
      >
        {selected && <Check size={12} strokeWidth={3} />}
      </div>
    </motion.button>
  );
}

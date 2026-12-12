import React from 'react';
import LivePulse from './LivePulse';

export default function StatusPill({
  label,
  color = '#c8ff5a',
  pulse = false,
  icon: Icon,
  style = {},
}) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 7,
        padding: '4px 11px',
        borderRadius: 999,
        fontSize: 11.5,
        fontWeight: 700,
        letterSpacing: '0.06em',
        textTransform: 'uppercase',
        color,
        background: `${color}18`,
        border: `1px solid ${color}45`,
        boxShadow: pulse ? `0 0 18px ${color}22` : 'none',
        ...style,
      }}
    >
      {pulse && <LivePulse color={color} size={7} />}
      {Icon && <Icon size={12} />}
      <span>{label}</span>
    </span>
  );
}

import React from 'react';
import { Shield, Users, UserCheck, Sparkles } from 'lucide-react';
import DemoRoleCard from './DemoRoleCard';

export const DEMO_ROLES = [
  {
    key: 'admin',
    title: 'ADMIN',
    subtitle: 'Festival Director',
    description: 'Full control room, smart allocation & operations',
    icon: Shield,
    accent: '#8b5cf6',
  },
  {
    key: 'leader',
    title: 'TEAM LEADER',
    subtitle: 'Stage Operations',
    description: 'Team roster, attendance check-in, tasks & swaps',
    icon: Users,
    accent: '#38bdf8',
  },
  {
    key: 'atharva',
    title: 'VOLUNTEER',
    subtitle: 'Festival Crew',
    description: 'Personal schedule, QR pass, tasks & certificate',
    icon: UserCheck,
    accent: '#c4ff3e',
  },
];

export default function DemoRoleSelector({ selectedRole, onSelectRole, onQuickLaunch, disabled }) {
  return (
    <div style={{ marginTop: 22 }}>
      <div
        aria-hidden="true"
        style={{
          height: 1,
          width: '100%',
          marginBottom: 18,
          background:
            'linear-gradient(90deg, transparent 0%, rgba(168, 85, 247, 0.45) 35%, rgba(255, 255, 255, 0.14) 65%, transparent 100%)',
        }}
      />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 10.5,
            fontWeight: 700,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: '#c4ff3e',
          }}
        >
          <Sparkles size={12} /> EXPLORE PRESENTATION DEMO
        </div>
        {selectedRole && (
          <button
            type="button"
            disabled={disabled}
            onClick={() => onQuickLaunch(selectedRole)}
            style={{
              background: 'none',
              border: 'none',
              color: '#c4b5fd',
              fontSize: 11.5,
              fontWeight: 600,
              cursor: 'pointer',
              textDecoration: 'underline',
            }}
          >
            Instant Enter →
          </button>
        )}
      </div>
      <p style={{ margin: '0 0 12px', fontSize: 12, color: '#9ca3af' }}>
        Choose a role and experience FestivalFlow.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {DEMO_ROLES.map((r) => (
          <DemoRoleCard
            key={r.key}
            roleKey={r.key}
            title={r.title}
            subtitle={r.subtitle}
            description={r.description}
            icon={r.icon}
            accent={r.accent}
            selected={selectedRole === r.key}
            disabled={disabled}
            onSelect={onSelectRole}
          />
        ))}
      </div>
    </div>
  );
}

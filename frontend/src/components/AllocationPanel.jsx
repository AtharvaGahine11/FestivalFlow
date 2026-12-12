import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, CheckCircle2 } from 'lucide-react';
import MagneticButton from './MagneticButton';

export default function AllocationPanel({
  volunteersCount,
  activitiesCount,
  solving,
  latestResult,
  onGenerate,
}) {
  return (
    <div
      className="card"
      style={{
        marginBottom: 18,
        background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.14), rgba(12, 14, 22, 0.96) 65%)',
        borderColor: 'rgba(139, 92, 246, 0.32)',
      }}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
        <div>
          <div style={{ fontSize: 11.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--accent-lime)', marginBottom: 4 }}>
            Intelligent Staffing Engine
          </div>
          <h3 style={{ margin: 0, fontSize: 19 }}>
            {volunteersCount} Volunteers • {activitiesCount} Activity Teams
          </h3>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--text-secondary)' }}>
            {latestResult?.feasible
              ? `Latest run staffed ${latestResult.filledSlotsCount}/${latestResult.totalSlots} teams with ${latestResult.assignedVolunteersCount} volunteers.`
              : 'Configure suitability and generate the highest-fit volunteer roster.'}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {latestResult?.feasible && (
            <span className="badge badge-green" style={{ padding: '6px 12px' }}>
              <CheckCircle2 size={14} /> Roster Ready
            </span>
          )}
          <MagneticButton className="btn btn-lime" onClick={onGenerate} disabled={solving} style={{ padding: '12px 24px' }}>
            <Sparkles size={15} /> {solving ? 'Computing Optimal Roster...' : 'Generate Optimal Allocation'}
          </MagneticButton>
        </div>
      </div>

      {solving && (
        <div style={{ marginTop: 14, height: 5, borderRadius: 999, background: 'var(--bg-elevated)', overflow: 'hidden' }}>
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '100%' }}
            transition={{ duration: 0.95, repeat: Infinity, ease: 'easeInOut' }}
            style={{ height: '100%', width: '45%', background: 'linear-gradient(90deg, #8b5cf6, #c4ff3e)' }}
          />
        </div>
      )}
    </div>
  );
}

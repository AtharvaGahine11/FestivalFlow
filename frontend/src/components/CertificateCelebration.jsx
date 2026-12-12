import React, { useMemo } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Award, CheckCircle2, X } from 'lucide-react';

const CONFETTI_COLORS = ['#8b5cf6', '#c4ff3e', '#38bdf8', '#f59e0b', '#e2e8f0'];

export default function CertificateCelebration({ visible, recipientName, certificateCode, onClose }) {
  const prefersReduced = useReducedMotion();

  const particles = useMemo(
    () =>
      Array.from({ length: 24 }, (_, idx) => ({
        id: idx,
        x: (idx - 12) * 18 + ((idx % 3) - 1) * 14,
        y: -70 - (idx % 5) * 24,
        rotate: (idx % 2 === 0 ? 1 : -1) * (120 + idx * 14),
        color: CONFETTI_COLORS[idx % CONFETTI_COLORS.length],
        delay: (idx % 6) * 0.03,
      })),
    []
  );

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.97 }}
          transition={{ duration: 0.28 }}
          style={{
            position: 'fixed',
            top: 22,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 80,
            pointerEvents: 'auto',
            width: 'min(440px, calc(100vw - 32px))',
          }}
        >
          {/* Confetti burst */}
          {!prefersReduced && (
            <div style={{ position: 'absolute', left: '50%', top: '50%', pointerEvents: 'none' }}>
              {particles.map((p) => (
                <motion.span
                  key={p.id}
                  initial={{ x: 0, y: 0, opacity: 1, scale: 1, rotate: 0 }}
                  animate={{ x: p.x, y: p.y, opacity: 0, scale: 0.7, rotate: p.rotate }}
                  transition={{ duration: 1.05, delay: p.delay, ease: 'easeOut' }}
                  style={{
                    position: 'absolute',
                    width: 7,
                    height: 7,
                    borderRadius: p.id % 2 === 0 ? 2 : '50%',
                    background: p.color,
                  }}
                />
              ))}
            </div>
          )}

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              padding: '13px 16px',
              borderRadius: 14,
              background: 'rgba(12, 14, 24, 0.94)',
              backdropFilter: 'blur(16px)',
              border: '1px solid rgba(196, 255, 62, 0.45)',
              boxShadow: '0 18px 44px rgba(0, 0, 0, 0.65), 0 0 28px rgba(139, 92, 246, 0.25)',
              color: '#f5f7ff',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 11, minWidth: 0 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  background: 'rgba(196, 255, 62, 0.14)',
                  border: '1px solid rgba(196, 255, 62, 0.36)',
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0,
                }}
              >
                <Award size={18} color="#c4ff3e" />
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700 }}>
                  <CheckCircle2 size={14} color="#10b981" />
                  <span>Certificate Issued</span>
                </div>
                <div style={{ fontSize: 12, color: '#9ca3af', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {recipientName ? `${recipientName} · ${certificateCode || 'PDF Ready'}` : 'Official PDF ready'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Dismiss celebration"
              style={{
                width: 26,
                height: 26,
                borderRadius: 7,
                border: '1px solid rgba(255,255,255,0.12)',
                background: 'rgba(255,255,255,0.05)',
                color: '#9ca3af',
                display: 'grid',
                placeItems: 'center',
                cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              <X size={13} />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

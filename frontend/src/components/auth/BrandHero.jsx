import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import AnimatedHeadline from '../AnimatedHeadline';

export default function BrandHero() {
  const prefersReduced = useReducedMotion();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 36 }}>
      {/* Animated Brand Mark */}
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55 }}
      >
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 14 }}>
          <motion.div
            whileHover={prefersReduced ? undefined : { scale: 1.07, boxShadow: '0 0 28px rgba(196, 255, 62, 0.45)' }}
            className="brand-mark"
            style={{ width: 44, height: 44, borderRadius: 12, background: 'transparent', padding: 0, overflow: 'hidden' }}
          >
            <img src="/logo.png" alt="FestivalFlow logo" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
          </motion.div>
          <div>
            <div className="brand-title" style={{ fontSize: 18, letterSpacing: '0.1em', color: '#ffffff', display: 'flex', alignItems: 'center', gap: 8 }}>
              FESTIVALFLOW
              <span
                className="font-condensed"
                style={{
                  fontSize: 12,
                  padding: '2px 7px',
                  borderRadius: 6,
                  background: 'rgba(139, 92, 246, 0.22)',
                  border: '1px solid rgba(168, 85, 247, 0.42)',
                  color: '#c4ff3e',
                }}
              >
                AFTER DARK
              </span>
            </div>
            <div style={{ fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#a78bfa', fontWeight: 600 }}>
              Own The Night. Run The Show.
            </div>
          </div>
        </Link>
      </motion.div>

      {/* Editorial Headline */}
      <div>
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '5px 13px',
            borderRadius: 999,
            background: 'rgba(196, 255, 62, 0.1)',
            border: '1px solid rgba(196, 255, 62, 0.28)',
            color: '#c4ff3e',
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            marginBottom: 20,
          }}
        >
          <Sparkles size={12} /> Event Command Access
        </motion.div>

        <AnimatedHeadline
          lines={['OWN THE NIGHT.', 'RUN THE SHOW.', 'MOVE THE CROWD.']}
          style={{
            fontFamily: 'var(--font-condensed)',
            fontSize: 'clamp(42px, 5.2vw, 72px)',
            lineHeight: 0.94,
            fontWeight: 700,
            margin: '0 0 20px',
            textTransform: 'uppercase',
            letterSpacing: '0.02em',
            background: 'linear-gradient(180deg, #ffffff 40%, #c4b5fd 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        />

        <motion.p
          initial={prefersReduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.35 }}
          style={{ fontSize: 16.5, color: '#9ca3af', maxWidth: 460, margin: 0, lineHeight: 1.6 }}
        >
          Your festival. Your people. One seamless experience.
        </motion.p>
      </div>

      {/* Atmospheric Festival Equalizer / Light Trail Visual */}
      <motion.div
        initial={prefersReduced ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.45 }}
        style={{
          padding: '16px 20px',
          borderRadius: 14,
          background: 'rgba(255, 255, 255, 0.03)',
          border: '1px solid rgba(255, 255, 255, 0.07)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          maxWidth: 440,
        }}
      >
        <div>
          <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#9ca3af' }}>
            Live Festival Network
          </div>
          <div style={{ fontSize: 13.5, fontWeight: 600, color: '#e5e7eb', marginTop: 2 }}>
            Admin • Team Leaders • Crew
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, height: 28 }}>
          {[14, 24, 18, 28, 16, 22, 12].map((h, i) => (
            <motion.span
              key={i}
              animate={prefersReduced ? undefined : { height: [h * 0.45, h, h * 0.55] }}
              transition={{ duration: 1.4 + i * 0.15, repeat: Infinity, ease: 'easeInOut' }}
              style={{
                width: 4,
                height: h,
                borderRadius: 999,
                background: i % 2 === 0 ? '#8b5cf6' : '#c4ff3e',
              }}
            />
          ))}
        </div>
      </motion.div>
    </div>
  );
}

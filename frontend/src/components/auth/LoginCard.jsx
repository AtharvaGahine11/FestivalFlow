import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { User, Lock, Mail, BadgeCheck, AlertCircle } from 'lucide-react';
import AuthTabs from './AuthTabs';
import AuthInput from './AuthInput';
import PrimaryLoginButton from './PrimaryLoginButton';
import DemoRoleSelector from './DemoRoleSelector';

export default function LoginCard({
  mode,
  onModeChange,
  username,
  setUsername,
  password,
  setPassword,
  email,
  setEmail,
  fullName,
  setFullName,
  submitting,
  errorMsg,
  selectedDemoRole,
  onSelectDemoRole,
  onQuickLaunchDemo,
  onSubmit,
}) {
  const prefersReduced = useReducedMotion();

  const itemMotion = (delay) =>
    prefersReduced
      ? {}
      : {
          initial: { opacity: 0, y: 10 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] },
        };

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      style={{
        width: '100%',
        maxWidth: 480,
        padding: 1,
        borderRadius: 22,
        background:
          'linear-gradient(135deg, rgba(196, 181, 253, 0.42) 0%, rgba(139, 92, 246, 0.16) 45%, rgba(255, 255, 255, 0.04) 100%)',
        boxShadow:
          '0 28px 70px rgba(0, 0, 0, 0.72), 0 10px 30px rgba(0, 0, 0, 0.5), 0 0 56px rgba(139, 92, 246, 0.2)',
      }}
    >
      <div
        style={{
          padding: 'clamp(22px, 4vw, 32px)',
          borderRadius: 21,
          background: 'rgba(13, 16, 28, 0.84)',
          backdropFilter: 'blur(26px)',
          WebkitBackdropFilter: 'blur(26px)',
        }}
      >
        <motion.div {...itemMotion(0.05)} style={{ marginBottom: 18 }}>
          <h2
            style={{
              margin: '0 0 4px',
              fontFamily: 'var(--font-display)',
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: '-0.02em',
              color: '#f8fafc',
            }}
          >
            {mode === 'login' ? 'Welcome back' : 'Join the crew'}
          </h2>
          <p style={{ margin: 0, fontSize: 13, color: '#94a3b8' }}>
            {mode === 'login'
              ? 'Sign in to access your FestivalFlow operations portal.'
              : 'Create your volunteer account for the active event.'}
          </p>
        </motion.div>

        <motion.div {...itemMotion(0.1)}>
          <AuthTabs mode={mode} onChange={onModeChange} />
        </motion.div>

        <AnimatePresence>
          {errorMsg && (
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              role="alert"
              style={{
                marginBottom: 14,
                padding: '10px 12px',
                borderRadius: 12,
                background: 'rgba(239, 68, 68, 0.14)',
                border: '1px solid rgba(239, 68, 68, 0.42)',
                color: '#fca5a5',
                fontSize: 12.5,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <AlertCircle size={15} style={{ flexShrink: 0 }} />
              <span>{errorMsg}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.form
          {...itemMotion(0.15)}
          onSubmit={onSubmit}
          style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
        >
          <AnimatePresence mode="wait">
            {mode === 'register' && (
              <motion.div
                key="register-fields"
                initial={prefersReduced ? false : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                style={{ display: 'flex', flexDirection: 'column', gap: 14, overflow: 'hidden' }}
              >
                <AuthInput
                  id="auth-fullname"
                  label="Full Name"
                  icon={BadgeCheck}
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                />
                <AuthInput
                  id="auth-email"
                  label="Email Address"
                  type="email"
                  icon={Mail}
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@festival.edu"
                />
              </motion.div>
            )}
          </AnimatePresence>

          <AuthInput
            id="auth-username"
            label="Username"
            icon={User}
            required
            autoFocus
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter username"
          />

          <AuthInput
            id="auth-password"
            label="Password"
            type="password"
            icon={Lock}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
          />

          <PrimaryLoginButton
            label={mode === 'login' ? 'ENTER FESTIVALFLOW' : 'CREATE VOLUNTEER ACCOUNT'}
            loading={submitting}
            disabled={submitting}
          />
        </motion.form>

        <motion.div {...itemMotion(0.22)}>
          <DemoRoleSelector
            selectedRole={selectedDemoRole}
            onSelectRole={onSelectDemoRole}
            onQuickLaunch={onQuickLaunchDemo}
            disabled={submitting}
          />
        </motion.div>
      </div>
    </motion.div>
  );
}

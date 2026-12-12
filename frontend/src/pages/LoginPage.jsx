import React, { useCallback, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { useAuth } from '../hooks/AuthContext';
import { useToast } from '../components/ToastProvider';
import FestivalBackground from '../components/auth/FestivalBackground';
import BrandHero from '../components/auth/BrandHero';
import LoginCard from '../components/auth/LoginCard';
import CinematicIntro from '../components/auth/CinematicIntro';

export default function LoginPage() {
  const { login, register, homePathForRole } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialTab = searchParams.get('tab') === 'register' ? 'register' : 'login';

  const [showIntro, setShowIntro] = useState(() => {
    if (initialTab === 'register') return false;
    try {
      return sessionStorage.getItem('ff_intro_seen') !== '1';
    } catch {
      return true;
    }
  });

  const handleIntroComplete = useCallback(() => {
    try {
      sessionStorage.setItem('ff_intro_seen', '1');
    } catch {}
    setShowIntro(false);
  }, []);

  const [mode, setMode] = useState(initialTab);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState(searchParams.get('email') || '');
  const [fullName, setFullName] = useState(searchParams.get('name') || '');
  const [selectedDemoRole, setSelectedDemoRole] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    setErrorMsg('');
  };

  const handleSelectDemoRole = (roleUsername) => {
    setSelectedDemoRole(roleUsername);
    setMode('login');
    setUsername(roleUsername);
    setPassword('festival2026');
    setErrorMsg('');
  };

  const handleQuickLaunchDemo = async (roleUsername) => {
    setSubmitting(true);
    setErrorMsg('');
    try {
      const u = await login(roleUsername, 'festival2026');
      addToast(`Signed in to Demo Mode as ${u.fullName}`, 'success');
      navigate(homePathForRole(u.role));
    } catch (err) {
      setErrorMsg(err.message);
      addToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');
    try {
      const u =
        mode === 'login'
          ? await login(username.trim(), password)
          : await register({
              username: username.trim(),
              email: email.trim(),
              password,
              fullName: fullName.trim(),
            });
      addToast(`Welcome, ${u.fullName}!`, 'success');
      navigate(homePathForRole(u.role));
    } catch (err) {
      setErrorMsg(err.message || 'Authentication failed');
      addToast(err.message || 'Authentication failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <AnimatePresence>
        {showIntro && <CinematicIntro onComplete={handleIntroComplete} />}
      </AnimatePresence>
      <FestivalBackground>
      <div
        className="login-two-col"
        style={{
          flex: 1,
          maxWidth: 1260,
          width: '100%',
          margin: '0 auto',
          padding: '40px 28px',
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.05fr) minmax(0, 480px)',
          alignItems: 'center',
          gap: 48,
        }}
      >
        <BrandHero />

        <div style={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
          <LoginCard
            mode={mode}
            onModeChange={handleModeChange}
            username={username}
            setUsername={setUsername}
            password={password}
            setPassword={setPassword}
            email={email}
            setEmail={setEmail}
            fullName={fullName}
            setFullName={setFullName}
            submitting={submitting}
            errorMsg={errorMsg}
            selectedDemoRole={selectedDemoRole}
            onSelectDemoRole={handleSelectDemoRole}
            onQuickLaunchDemo={handleQuickLaunchDemo}
            onSubmit={handleSubmit}
          />
        </div>
      </div>

      <style>{`
        @media (max-width: 960px) {
          .login-two-col {
            grid-template-columns: 1fr !important;
            gap: 32px !important;
            padding: 28px 18px !important;
          }
        }
      `}</style>
    </FestivalBackground>
    </>
  );
}

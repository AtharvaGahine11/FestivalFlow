import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Disc3,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Sparkles,
  Volume2,
  VolumeX,
  Radio,
  AlertCircle,
} from 'lucide-react';
import { useAudio } from '../hooks/AudioContext';
import TrackArtwork from './TrackArtwork';
import AudioVisualizer, { Waveform } from './AudioVisualizer';
import MusicModeSwitcher from './MusicModeSwitcher';

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

export function CompactMusicPlayer({ onExpand, onMinimize }) {
  const {
    mode,
    currentModeInfo,
    currentTrack,
    isPlaying,
    globalMute,
    reducedMotion,
    togglePlay,
    toggleGlobalMute,
  } = useAudio();

  const isMarathi = mode === 'MARATHI';
  const accent = currentModeInfo.palette.primary;

  return (
    <div
      style={{
        borderRadius: 16,
        background: isMarathi ? 'rgba(18, 12, 7, 0.92)' : 'rgba(10, 12, 20, 0.92)',
        backdropFilter: 'blur(18px)',
        border: `1px solid ${isPlaying ? `${accent}66` : 'rgba(255,255,255,0.12)'}`,
        boxShadow: isPlaying ? `0 14px 36px rgba(0,0,0,0.6), 0 0 24px ${accent}28` : '0 14px 32px rgba(0,0,0,0.5)',
        padding: '10px 12px',
        color: '#f5f7ff',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <TrackArtwork mode={mode} size={42} isPlaying={isPlaying} reducedMotion={reducedMotion} />

        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: '0.09em', textTransform: 'uppercase', color: currentModeInfo.palette.secondary }}>
            {currentModeInfo.shortLabel} Mode
          </div>
          <div style={{ fontSize: 12.5, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {currentTrack.title}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pause music' : 'Play music'}
            style={{
              width: 30,
              height: 30,
              borderRadius: 8,
              border: `1px solid ${isPlaying ? accent : 'rgba(255,255,255,0.18)'}`,
              background: isPlaying ? `${accent}26` : 'rgba(255,255,255,0.06)',
              color: '#fff',
              display: 'grid',
              placeItems: 'center',
              cursor: 'pointer',
            }}
          >
            {isPlaying ? <Pause size={14} /> : <Play size={14} style={{ marginLeft: 1 }} />}
          </button>

          <button type="button" onClick={toggleGlobalMute} title={globalMute ? 'Unmute' : 'Mute'} aria-label="Toggle Mute" style={iconBtnStyle}>
            {globalMute ? <VolumeX size={13} color="#ef4444" /> : <Volume2 size={13} />}
          </button>

          <button type="button" onClick={onExpand} title="Expand player" aria-label="Expand player" style={iconBtnStyle}>
            <Maximize2 size={13} />
          </button>

          <button type="button" onClick={onMinimize} title="Minimize to mini pill" aria-label="Minimize player" style={{ ...iconBtnStyle, fontWeight: 700 }}>
            —
          </button>
        </div>
      </div>

      <div style={{ marginTop: 8 }}>
        <Waveform barCount={16} height={14} compact />
      </div>
    </div>
  );
}

export function ExpandedMusicPlayer({ onCollapse, onMinimize, isMobile }) {
  const {
    mode,
    currentModeInfo,
    currentTrack,
    isPlaying,
    musicVolume,
    globalMute,
    sfxEnabled,
    currentTime,
    duration,
    sectionName,
    audioError,
    reducedMotion,
    togglePlay,
    nextTrack,
    prevTrack,
    seekTo,
    setMusicVolume,
    toggleGlobalMute,
    toggleSfx,
  } = useAudio();

  const isMarathi = mode === 'MARATHI';
  const accent = currentModeInfo.palette.primary;

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reducedMotion ? undefined : { opacity: 0, y: 12, scale: 0.98 }}
      style={{
        borderRadius: isMobile ? 0 : 20,
        background: isMarathi
          ? 'linear-gradient(165deg, rgba(24, 15, 7, 0.96), rgba(10, 9, 12, 0.98))'
          : 'linear-gradient(165deg, rgba(16, 12, 24, 0.96), rgba(8, 9, 14, 0.98))',
        backdropFilter: 'blur(22px)',
        border: isMobile ? 'none' : `1px solid ${isPlaying ? `${accent}70` : 'rgba(255,255,255,0.14)'}`,
        boxShadow: isPlaying ? `0 22px 54px rgba(0,0,0,0.72), 0 0 36px ${accent}2a` : '0 22px 48px rgba(0,0,0,0.65)',
        padding: isMobile ? '22px 18px 28px' : '16px 18px',
        color: '#f5f7ff',
        display: 'grid',
        gap: 14,
        height: isMobile ? '100%' : 'auto',
        overflowY: isMobile ? 'auto' : 'visible',
      }}
    >
      {/* Top Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: currentModeInfo.palette.secondary }}>
          <Radio size={13} color={accent} />
          FestivalFlow Sound Experience
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <Link
            to="/music-lounge"
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: currentModeInfo.palette.secondary,
              padding: '4px 9px',
              borderRadius: 7,
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.1)',
            }}
          >
            Open Lounge
          </Link>
          <button type="button" onClick={onCollapse} title="Compact view" aria-label="Compact player" style={iconBtnStyle}>
            <Minimize2 size={13} />
          </button>
          <button type="button" onClick={onMinimize} title="Minimize to pill" aria-label="Minimize player" style={{ ...iconBtnStyle, fontWeight: 700 }}>
            —
          </button>
        </div>
      </div>

      {/* Mode Switcher Cards */}
      <MusicModeSwitcher compact />

      {/* Large Artwork + Track Metadata */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <TrackArtwork
          mode={mode}
          size={isMobile ? 96 : 82}
          isPlaying={isPlaying}
          reducedMotion={reducedMotion}
          sectionName={sectionName}
        />
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontSize: 10.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.09em', color: currentModeInfo.palette.secondary }}>
            {currentTrack.genre} · {currentTrack.bpm} BPM
          </div>
          <div style={{ fontSize: 15.5, fontWeight: 800, marginTop: 2, lineHeight: 1.25 }}>
            {currentTrack.title}
          </div>
          <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 2 }}>
            {currentTrack.artist}
          </div>
          {isMarathi && (
            <div style={{ fontSize: 10.5, fontWeight: 700, color: '#fbbf24', marginTop: 4 }}>
              Section: {sectionName}
            </div>
          )}
        </div>
      </div>

      {audioError && (
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 8,
            padding: '8px 10px',
            borderRadius: 10,
            background: 'rgba(239, 68, 68, 0.14)',
            border: '1px solid rgba(239, 68, 68, 0.35)',
            fontSize: 11.5,
            color: '#fecaca',
          }}
        >
          <AlertCircle size={14} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>{audioError}</span>
        </div>
      )}

      {/* Audio Visualizer */}
      <AudioVisualizer height={36} barCount={16} />

      {/* Seek Bar & Timestamps */}
      <div>
        <input
          type="range"
          min="0"
          max={duration || 64}
          step="1"
          value={Math.min(currentTime, duration || 64)}
          onChange={(e) => seekTo(e.target.value)}
          aria-label="Seek track position"
          style={{ width: '100%', accentColor: accent, cursor: 'pointer' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10.5, fontFamily: 'var(--font-mono)', color: '#9ca3af', marginTop: 2 }}>
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {/* Transport Controls */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button type="button" onClick={prevTrack} aria-label="Previous track" style={transportBtnStyle}>
            <SkipBack size={15} />
          </button>
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            style={{
              width: 42,
              height: 42,
              borderRadius: 12,
              border: `1px solid ${accent}`,
              background: accent,
              color: '#fff',
              display: 'grid',
              placeItems: 'center',
              cursor: 'pointer',
              boxShadow: `0 6px 20px ${accent}55`,
            }}
          >
            {isPlaying ? <Pause size={18} /> : <Play size={18} style={{ marginLeft: 2 }} />}
          </button>
          <button type="button" onClick={nextTrack} aria-label="Next track" style={transportBtnStyle}>
            <SkipForward size={15} />
          </button>
        </div>

        {/* Volume + Mute + SFX */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, justifyContent: 'flex-end' }}>
          <button
            type="button"
            onClick={toggleSfx}
            title="Toggle UI Sound Effects"
            style={{
              ...iconBtnStyle,
              width: 'auto',
              padding: '0 8px',
              gap: 4,
              fontSize: 10.5,
              fontWeight: 700,
              color: sfxEnabled ? '#c4ff3e' : '#9ca3af',
              borderColor: sfxEnabled ? 'rgba(196,255,62,0.4)' : 'rgba(255,255,255,0.12)',
            }}
          >
            <Sparkles size={11} /> SFX
          </button>
          <button type="button" onClick={toggleGlobalMute} aria-label="Global mute" style={iconBtnStyle}>
            {globalMute ? <VolumeX size={14} color="#ef4444" /> : <Volume2 size={14} />}
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.02"
            value={globalMute ? 0 : musicVolume}
            onChange={(e) => setMusicVolume(e.target.value)}
            aria-label="Music volume"
            style={{ width: 72, accentColor: accent, cursor: 'pointer' }}
          />
        </div>
      </div>
    </motion.div>
  );
}

export default function GlobalMusicPlayer() {
  const { mode, currentModeInfo, currentTrack, isPlaying, globalMute, reducedMotion, togglePlay, toggleGlobalMute } = useAudio();
  const [viewState, setViewState] = useState('compact'); // 'mini' | 'compact' | 'expanded'
  const [isMobile, setIsMobile] = useState(() => (typeof window !== 'undefined' ? window.innerWidth < 640 : false));

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const accent = currentModeInfo.palette.primary;

  if (viewState === 'mini') {
    return (
      <div style={{ position: 'fixed', right: 16, bottom: 16, zIndex: 60 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '7px 12px',
            borderRadius: 999,
            background: mode === 'MARATHI' ? 'rgba(20, 13, 7, 0.92)' : 'rgba(10, 12, 20, 0.92)',
            backdropFilter: 'blur(16px)',
            border: `1px solid ${isPlaying ? `${accent}70` : 'rgba(255,255,255,0.14)'}`,
            color: '#f5f7ff',
            boxShadow: isPlaying ? `0 8px 26px ${accent}38` : '0 8px 22px rgba(0,0,0,0.45)',
            fontSize: 12,
          }}
        >
          <Disc3
            size={15}
            color={isPlaying ? accent : '#9ca3af'}
            style={{ animation: isPlaying && !reducedMotion ? 'spin 3s linear infinite' : 'none' }}
          />
          <span
            onClick={() => setViewState('compact')}
            style={{ fontWeight: 600, maxWidth: 130, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', cursor: 'pointer' }}
          >
            {currentTrack.title}
          </span>
          <button type="button" onClick={togglePlay} aria-label={isPlaying ? 'Pause' : 'Play'} style={iconBtnStyle}>
            {isPlaying ? <Pause size={12} /> : <Play size={12} />}
          </button>
          <button type="button" onClick={toggleGlobalMute} aria-label="Mute" style={iconBtnStyle}>
            {globalMute ? <VolumeX size={12} color="#ef4444" /> : <Volume2 size={12} />}
          </button>
          <button type="button" onClick={() => setViewState('expanded')} aria-label="Expand" style={iconBtnStyle}>
            <Maximize2 size={12} />
          </button>
        </div>
      </div>
    );
  }

  if (viewState === 'expanded' && isMobile) {
    return (
      <div style={{ position: 'fixed', inset: 0, zIndex: 75 }}>
        <AnimatePresence>
          <ExpandedMusicPlayer
            isMobile
            onCollapse={() => setViewState('compact')}
            onMinimize={() => setViewState('mini')}
          />
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div
      style={{
        position: 'fixed',
        right: 16,
        bottom: 16,
        zIndex: 60,
        width: viewState === 'expanded' ? 'min(390px, calc(100vw - 32px))' : 'min(300px, calc(100vw - 32px))',
      }}
    >
      <AnimatePresence mode="wait">
        {viewState === 'expanded' ? (
          <ExpandedMusicPlayer
            key="expanded"
            isMobile={false}
            onCollapse={() => setViewState('compact')}
            onMinimize={() => setViewState('mini')}
          />
        ) : (
          <CompactMusicPlayer
            key="compact"
            onExpand={() => setViewState('expanded')}
            onMinimize={() => setViewState('mini')}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

const iconBtnStyle = {
  width: 26,
  height: 26,
  borderRadius: 7,
  border: '1px solid rgba(255,255,255,0.12)',
  background: 'rgba(255,255,255,0.05)',
  color: '#e5e7eb',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
};

const transportBtnStyle = {
  width: 34,
  height: 34,
  borderRadius: 10,
  border: '1px solid rgba(255,255,255,0.14)',
  background: 'rgba(255,255,255,0.06)',
  color: '#f5f7ff',
  display: 'grid',
  placeItems: 'center',
  cursor: 'pointer',
};

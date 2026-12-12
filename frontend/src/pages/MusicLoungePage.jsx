import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Disc3,
  Pause,
  Play,
  Radio,
  SkipBack,
  SkipForward,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { useAudio } from '../hooks/AudioContext';
import { useAuth } from '../hooks/AuthContext';
import MusicModeSwitcher from '../components/MusicModeSwitcher';
import TrackArtwork from '../components/TrackArtwork';
import AudioVisualizer from '../components/AudioVisualizer';
import MusicSettings from '../components/MusicSettings';

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

export default function MusicLoungePage({ standalone = false }) {
  const { user, homePathForRole } = useAuth();
  const {
    tracks,
    marathiSections,
    mode,
    currentModeInfo,
    currentTrack,
    trackId,
    isPlaying,
    currentTime,
    duration,
    sectionName,
    customAssets,
    audioError,
    reducedMotion,
    togglePlay,
    selectTrack,
    nextTrack,
    prevTrack,
    seekTo,
  } = useAudio();

  const isMarathi = mode === 'MARATHI';
  const accent = currentModeInfo.palette.primary;
  const secondary = currentModeInfo.palette.secondary;

  return (
    <div
      style={{
        minHeight: standalone ? '100vh' : 'auto',
        padding: standalone ? '28px 24px 96px' : '0 0 72px',
        maxWidth: standalone ? 1180 : '100%',
        margin: '0 auto',
      }}
    >
      {standalone && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <Link to={user ? homePathForRole(user.role) : '/'} className="btn btn-sm">
            <ArrowLeft size={14} /> {user ? 'Back to Portal' : 'Back to Home'}
          </Link>
          <span className="badge badge-violet">FESTIVALFLOW SOUND EXPERIENCE</span>
        </div>
      )}

      {/* Hero Section */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="card"
        style={{
          marginBottom: 20,
          padding: '28px 26px',
          background: isMarathi
            ? 'radial-gradient(circle at 85% 20%, rgba(249, 115, 22, 0.22), transparent 55%), linear-gradient(135deg, #160e07, #090a10)'
            : 'radial-gradient(circle at 85% 20%, rgba(220, 38, 38, 0.2), transparent 55%), linear-gradient(135deg, #120c1b, #08090e)',
          borderColor: `${accent}55`,
          boxShadow: `0 18px 46px rgba(0,0,0,0.5), 0 0 36px ${accent}1a`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 11.5, fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: secondary, marginBottom: 8 }}>
          <Radio size={14} color={accent} /> FestivalFlow Sound Experience
        </div>
        <h1
          style={{
            fontFamily: 'var(--font-condensed)',
            fontSize: 'clamp(36px, 5vw, 58px)',
            lineHeight: 0.96,
            letterSpacing: '0.03em',
            margin: '0 0 8px',
          }}
        >
          CHOOSE YOUR ENERGY.
        </h1>
        <p style={{ margin: 0, fontSize: 14.5, color: 'var(--text-secondary)', letterSpacing: '0.06em', textTransform: 'uppercase', fontWeight: 600 }}>
          FROM GLOBAL HYPE TO MAHARASHTRIAN FESTIVAL BEATS.
        </p>
      </motion.div>

      {/* Mode Switcher */}
      <div style={{ marginBottom: 20 }}>
        <MusicModeSwitcher />
      </div>

      {/* Now Playing Stage + Playlist */}
      <div className="grid-2" style={{ gap: 18, marginBottom: 20, alignItems: 'start' }}>
        {/* Active Stage Player */}
        <div className="card" style={{ display: 'grid', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <TrackArtwork
              mode={mode}
              size={104}
              isPlaying={isPlaying}
              reducedMotion={reducedMotion}
              sectionName={sectionName}
            />
            <div style={{ minWidth: 0, flex: 1 }}>
              <span
                className="badge"
                style={{
                  background: `${accent}22`,
                  borderColor: `${accent}55`,
                  color: secondary,
                  marginBottom: 6,
                }}
              >
                {currentModeInfo.label}
              </span>
              <h2 style={{ margin: '0 0 4px', fontSize: 20, lineHeight: 1.2 }}>{currentTrack.title}</h2>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                {currentTrack.artist} · {currentTrack.genre} · {currentTrack.bpm} BPM
              </div>
            </div>
          </div>

          {audioError && (
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 8,
                padding: '10px 12px',
                borderRadius: 10,
                background: 'rgba(239, 68, 68, 0.14)',
                border: '1px solid rgba(239, 68, 68, 0.35)',
                fontSize: 12.5,
                color: '#fecaca',
              }}
            >
              <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{audioError}</span>
            </div>
          )}

          {/* Marathi 5-Section Percussion Arrangement */}
          {isMarathi && (
            <div style={{ display: 'grid', gap: 8 }}>
              <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.09em', color: '#fbbf24' }}>
                Dhol-Tasha Pathak Arrangement
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {marathiSections.map((sec) => {
                  const active = sectionName === sec.id;
                  return (
                    <span
                      key={sec.id}
                      title={sec.desc}
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        padding: '4px 9px',
                        borderRadius: 8,
                        background: active ? 'rgba(249, 115, 22, 0.25)' : 'rgba(255,255,255,0.04)',
                        border: `1px solid ${active ? '#fbbf24' : 'rgba(255,255,255,0.08)'}`,
                        color: active ? '#fde68a' : 'var(--text-secondary)',
                      }}
                    >
                      {sec.label}
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          <AudioVisualizer height={52} barCount={16} />

          <div>
            <input
              type="range"
              min="0"
              max={duration || 64}
              step="1"
              value={Math.min(currentTime, duration || 64)}
              onChange={(e) => seekTo(e.target.value)}
              aria-label="Seek track"
              style={{ width: '100%', accentColor: accent, cursor: 'pointer' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
            <button type="button" className="btn btn-sm" onClick={prevTrack} aria-label="Previous track">
              <SkipBack size={15} /> Prev
            </button>
            <button
              type="button"
              onClick={togglePlay}
              className="btn"
              style={{
                background: accent,
                borderColor: accent,
                color: '#fff',
                padding: '10px 24px',
                boxShadow: `0 8px 24px ${accent}48`,
              }}
            >
              {isPlaying ? <Pause size={16} /> : <Play size={16} />}
              {isPlaying ? 'Pause' : 'Play Track'}
            </button>
            <button type="button" className="btn btn-sm" onClick={nextTrack} aria-label="Next track">
              Next <SkipForward size={15} />
            </button>
          </div>
        </div>

        {/* Available Playlists & Tracks */}
        <div className="card" style={{ display: 'grid', gap: 12 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--accent)' }}>
              Curated Lineup
            </div>
            <h3 style={{ margin: '2px 0 0', fontSize: 18 }}>FestivalFlow Playlists &amp; Licensed Slots</h3>
          </div>

          <div style={{ display: 'grid', gap: 10 }}>
            {tracks.map((t) => {
              const selected = t.id === trackId;
              const hasLicensedAsset = Boolean(customAssets[t.id]);
              const unavailable = t.engineType === 'EXTERNAL_ONLY' && !hasLicensedAsset;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => selectTrack(t.id)}
                  style={{
                    textAlign: 'left',
                    padding: '12px 14px',
                    borderRadius: 12,
                    border: `1px solid ${selected ? `${accent}88` : 'var(--border-subtle)'}`,
                    background: selected ? `${accent}14` : 'rgba(255,255,255,0.02)',
                    color: 'var(--text-primary)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                    <TrackArtwork mode={t.mode} size={44} isPlaying={selected && isPlaying} reducedMotion={reducedMotion} />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 13.5, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {t.title}
                      </div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
                        {t.artist} · {t.bpm} BPM
                      </div>
                    </div>
                  </div>
                  <div style={{ flexShrink: 0 }}>
                    {unavailable ? (
                      <span className="badge badge-warning">Licensed File Needed</span>
                    ) : selected && isPlaying ? (
                      <span className="badge badge-success">
                        <Disc3 size={11} /> Playing
                      </span>
                    ) : (
                      <span className="badge badge-violet">
                        <CheckCircle2 size={11} /> Ready
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Global Audio Settings & Admin Asset Management */}
      <MusicSettings />
    </div>
  );
}

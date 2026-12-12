import React, { useState } from 'react';
import { Volume2, VolumeX, Sparkles, Music2, ShieldCheck, Upload, Trash2, Save } from 'lucide-react';
import { useAudio } from '../hooks/AudioContext';
import { useAuth } from '../hooks/AuthContext';

export default function MusicSettings() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ROLE_ADMIN';
  const {
    tracks,
    musicEnabled,
    musicVolume,
    sfxEnabled,
    sfxVolume,
    globalMute,
    rememberPrefs,
    customAssets,
    toggleMusicEnabled,
    setMusicVolume,
    toggleSfx,
    setSfxVolume,
    toggleGlobalMute,
    toggleRememberPrefs,
    setCustomAsset,
    playSuccess,
  } = useAudio();

  const [urlInputs, setUrlInputs] = useState(() => ({ ...customAssets }));

  const handleFileUpload = (trackId, file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCustomAsset(trackId, reader.result);
        setUrlInputs((prev) => ({ ...prev, [trackId]: '(Uploaded Local Audio File)' }));
        playSuccess();
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      {/* Core Audio & Accessibility Controls */}
      <div className="card" style={{ display: 'grid', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--accent-lime)' }}>
              Global Sound Controls
            </div>
            <h3 style={{ margin: '2px 0 0', fontSize: 18 }}>Audio &amp; Accessibility Preferences</h3>
          </div>
          <button
            type="button"
            className={`btn btn-sm ${globalMute ? 'btn-danger' : ''}`}
            onClick={toggleGlobalMute}
          >
            {globalMute ? <VolumeX size={14} /> : <Volume2 size={14} />}
            {globalMute ? 'Global Mute: ON' : 'Global Mute: OFF'}
          </button>
        </div>

        {/* Toggles Grid */}
        <div className="grid-3" style={{ gap: 12 }}>
          <div style={toggleBoxStyle}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Music2 size={14} color="var(--accent)" /> Background Music
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', marginTop: 2 }}>
                OFF by default; starts only on click.
              </div>
            </div>
            <button
              type="button"
              className={`btn btn-sm ${musicEnabled ? 'btn-primary' : ''}`}
              onClick={toggleMusicEnabled}
            >
              {musicEnabled ? 'Enabled' : 'Disabled'}
            </button>
          </div>

          <div style={toggleBoxStyle}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Sparkles size={14} color="var(--accent-lime)" /> UI Sound Effects
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', marginTop: 2 }}>
                QR scans, certificates, tasks &amp; alerts.
              </div>
            </div>
            <button
              type="button"
              className={`btn btn-sm ${sfxEnabled ? 'btn-lime' : ''}`}
              onClick={toggleSfx}
            >
              {sfxEnabled ? 'SFX ON' : 'SFX OFF'}
            </button>
          </div>

          <div style={toggleBoxStyle}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                <ShieldCheck size={14} color="var(--accent-blue)" /> Remember Preferences
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', marginTop: 2 }}>
                Save mode, track &amp; volume locally.
              </div>
            </div>
            <button
              type="button"
              className={`btn btn-sm ${rememberPrefs ? 'btn-primary' : ''}`}
              onClick={toggleRememberPrefs}
            >
              {rememberPrefs ? 'Saved' : 'Session Only'}
            </button>
          </div>
        </div>

        {/* Separate Volume Sliders */}
        <div className="grid-2" style={{ gap: 16 }}>
          <label style={sliderBoxStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, fontWeight: 600 }}>
              <span>Background Music Volume</span>
              <span style={{ fontFamily: 'var(--font-mono)' }}>{Math.round(musicVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.02"
              value={musicVolume}
              onChange={(e) => setMusicVolume(e.target.value)}
              style={{ width: '100%', accentColor: 'var(--accent)', cursor: 'pointer' }}
            />
          </label>

          <label style={sliderBoxStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, fontWeight: 600 }}>
              <span>UI Sound Effects Volume</span>
              <span style={{ fontFamily: 'var(--font-mono)' }}>{Math.round(sfxVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.02"
              value={sfxVolume}
              onChange={(e) => setSfxVolume(e.target.value)}
              style={{ width: '100%', accentColor: 'var(--accent-lime)', cursor: 'pointer' }}
            />
          </label>
        </div>
      </div>

      {/* Admin Authorized Music Asset Configuration */}
      {isAdmin && (
        <div className="card" style={{ display: 'grid', gap: 14 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#f97316' }}>
              Admin Audio Asset Management
            </div>
            <h3 style={{ margin: '2px 0 4px', fontSize: 17 }}>Authorized &amp; Licensed Track Assets</h3>
            <p style={{ margin: 0, fontSize: 12.5, color: 'var(--text-secondary)' }}>
              Bind an authorized audio URL (e.g. <code>/audio/hype/fein-authorized.mp3</code>) or upload a local licensed audio file without changing frontend code. Built-in FestivalFlow Originals remain available as fallbacks.
            </p>
          </div>

          <div style={{ display: 'grid', gap: 10 }}>
            {tracks.map((t) => {
              const hasCustom = Boolean(customAssets[t.id]);
              return (
                <div
                  key={t.id}
                  style={{
                    padding: '12px 14px',
                    borderRadius: 12,
                    border: '1px solid var(--border-subtle)',
                    background: 'rgba(255,255,255,0.02)',
                    display: 'grid',
                    gap: 8,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                    <div>
                      <strong style={{ fontSize: 13 }}>{t.title}</strong>
                      <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
                        Expected path: <code>{t.defaultAssetUrl}</code>
                      </div>
                    </div>
                    <span className={`badge ${hasCustom ? 'badge-success' : t.isLicensedSlot ? 'badge-warning' : 'badge-violet'}`}>
                      {hasCustom ? 'Custom Asset Bound' : t.isLicensedSlot ? 'Awaiting Licensed File' : 'Built-in Original Active'}
                    </span>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                    <input
                      className="input"
                      style={{ flex: 1, minWidth: 220 }}
                      placeholder={`Enter authorized URL or ${t.defaultAssetUrl}`}
                      value={urlInputs[t.id] || ''}
                      onChange={(e) => setUrlInputs((prev) => ({ ...prev, [t.id]: e.target.value }))}
                    />
                    <button
                      type="button"
                      className="btn btn-sm btn-primary"
                      onClick={() => {
                        setCustomAsset(t.id, urlInputs[t.id] || '');
                        playSuccess();
                      }}
                    >
                      <Save size={13} /> Save URL
                    </button>
                    <label className="btn btn-sm" style={{ cursor: 'pointer' }}>
                      <Upload size={13} /> Upload Audio
                      <input
                        type="file"
                        accept="audio/*"
                        style={{ display: 'none' }}
                        onChange={(e) => handleFileUpload(t.id, e.target.files?.[0])}
                      />
                    </label>
                    {hasCustom && (
                      <button
                        type="button"
                        className="btn btn-sm btn-danger"
                        onClick={() => {
                          setCustomAsset(t.id, '');
                          setUrlInputs((prev) => ({ ...prev, [t.id]: '' }));
                        }}
                      >
                        <Trash2 size={13} /> Clear
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

const toggleBoxStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 10,
  padding: '12px 14px',
  borderRadius: 12,
  border: '1px solid var(--border-subtle)',
  background: 'rgba(255,255,255,0.02)',
};

const sliderBoxStyle = {
  display: 'grid',
  gap: 8,
  padding: '12px 14px',
  borderRadius: 12,
  border: '1px solid var(--border-subtle)',
  background: 'rgba(255,255,255,0.02)',
};

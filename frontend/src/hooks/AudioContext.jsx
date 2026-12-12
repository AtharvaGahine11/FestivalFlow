import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

const AudioCtx = createContext(null);

export const MUSIC_MODES = {
  HYPE: {
    id: 'HYPE',
    label: 'HYPE MODE',
    shortLabel: 'Hype',
    subtitle: 'International Underground Trap / Drill',
    description: 'Heavy 808 sub-bass, punchy kicks, rapid hi-hats & dark stage energy.',
    palette: {
      primary: '#dc2626',
      secondary: '#8b5cf6',
      surface: '#0a090d',
      text: '#f5f7ff',
      chrome: '#e2e8f0',
    },
  },
  MARATHI: {
    id: 'MARATHI',
    label: 'MARATHI FESTIVAL MODE',
    shortLabel: 'Dhol-Tasha',
    subtitle: 'Maharashtrian Ganpati Dhol-Tasha Pathak',
    description: 'Traditional Dhol, crisp Tasha rolls, Tabla grooves & Lezim-inspired celebratory energy.',
    palette: {
      primary: '#f97316',
      secondary: '#fbbf24',
      surface: '#110c07',
      text: '#fff7ed',
      chrome: '#fde68a',
    },
  },
};

export const MARATHI_SECTIONS = [
  { id: 'INTRO', label: 'Intro', bars: 4, desc: 'Gradual Dhol & Tabla pulse' },
  { id: 'BUILD-UP', label: 'Build-Up', bars: 4, desc: 'Stronger Dhol + Tasha rolls' },
  { id: 'MAIN DROP', label: 'Main Drop', bars: 8, desc: 'Synchronized Dhol-Tasha Pathak' },
  { id: 'BREAKDOWN', label: 'Breakdown', bars: 4, desc: 'Tabla & lighter percussion' },
  { id: 'FINAL BUILD', label: 'Final Build', bars: 8, desc: 'Layered Dhol, Tasha & Lezim climax' },
];

export const TRACK_CATALOG = [
  {
    id: 'hype-original',
    mode: 'HYPE',
    title: 'FestivalFlow Original Hype Instrumental',
    artist: 'FestivalFlow Sound Lab',
    genre: 'Underground Trap / Drill',
    bpm: 140,
    durationSec: 64,
    isLicensedSlot: false,
    defaultAssetUrl: '/audio/hype/festivalflow-hype-original.mp3',
    engineType: 'SYNTH_HYPE',
  },
  {
    id: 'hype-fein-slot',
    mode: 'HYPE',
    title: 'FE!N — Travis Scott (Licensed Asset)',
    artist: 'Authorized / Licensed Recording Slot',
    genre: 'High-Energy Trap / Concert',
    bpm: 148,
    durationSec: 192,
    isLicensedSlot: true,
    defaultAssetUrl: '/audio/hype/fein-authorized.mp3',
    engineType: 'EXTERNAL_ONLY',
  },
  {
    id: 'marathi-dhol-tasha',
    mode: 'MARATHI',
    title: 'Ganpati Dhol-Tasha Celebration',
    artist: 'FestivalFlow Original Sound',
    genre: 'Maharashtrian Festival Percussion',
    bpm: 132,
    durationSec: 80,
    isLicensedSlot: false,
    defaultAssetUrl: '/audio/marathi/ganpati-dhol-tasha-original.mp3',
    engineType: 'SYNTH_MARATHI',
  },
];

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage errors
  }
}

function getMarathiSectionForStep(step) {
  // 16 steps per bar; total 28 bars = 448 steps loop
  const bar = Math.floor((step % 448) / 16);
  if (bar < 4) return 'INTRO';
  if (bar < 8) return 'BUILD-UP';
  if (bar < 16) return 'MAIN DROP';
  if (bar < 20) return 'BREAKDOWN';
  return 'FINAL BUILD';
}

export function AudioProvider({ children }) {
  const [rememberPrefs, setRememberPrefsState] = useState(() => readStorage('ff_audio_remember', true));
  const [musicEnabled, setMusicEnabledState] = useState(() => readStorage('ff_audio_enabled', true));
  const [mode, setModeState] = useState(() => readStorage('ff_audio_mode', 'HYPE'));
  const [trackId, setTrackIdState] = useState(() => readStorage('ff_audio_track', 'hype-original'));
  const [musicVolume, setMusicVolumeState] = useState(() => readStorage('ff_audio_volume', 0.45));
  const [sfxEnabled, setSfxEnabledState] = useState(() => readStorage('ff_audio_sfx', false));
  const [sfxVolume, setSfxVolumeState] = useState(() => readStorage('ff_audio_sfx_volume', 0.5));
  const [globalMute, setGlobalMuteState] = useState(() => readStorage('ff_audio_muted', false));
  const [customAssets, setCustomAssetsState] = useState(() => readStorage('ff_audio_custom_assets', {}));

  // Playback state: ALWAYS OFF by default
  const [isPlaying, setIsPlaying] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(64);
  const [sectionName, setSectionName] = useState('INTRO');
  const [assetStatus, setAssetStatus] = useState({}); // { [trackId]: 'ready' | 'unavailable' | 'checking' }
  const [audioError, setAudioError] = useState('');
  const [reducedMotion, setReducedMotion] = useState(false);

  const ctxRef = useRef(null);
  const masterGainRef = useRef(null);
  const sfxGainRef = useRef(null);
  const analyserRef = useRef(null);
  const noiseBufferRef = useRef(null);
  const htmlAudioRef = useRef(null);
  const mediaSourceConnectedRef = useRef(false);

  const schedulerRef = useRef(null);
  const stepRef = useRef(0);
  const nextNoteTimeRef = useRef(0);
  const wasPlayingBeforeHideRef = useRef(false);
  const freqArrayRef = useRef(new Uint8Array(32));

  const currentTrack = useMemo(
    () => TRACK_CATALOG.find((t) => t.id === trackId) || TRACK_CATALOG[0],
    [trackId]
  );

  const activeAssetUrl = useMemo(() => {
    const custom = customAssets[currentTrack.id];
    if (custom && typeof custom === 'string' && custom.trim()) return custom.trim();
    return null;
  }, [customAssets, currentTrack.id]);

  // Create single shared HTMLAudioElement once
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const el = new Audio();
    el.preload = 'metadata';
    el.loop = true;
    htmlAudioRef.current = el;

    const onTimeUpdate = () => {
      if (!Number.isNaN(el.currentTime)) setCurrentTime(el.currentTime);
    };
    const onLoadedMetadata = () => {
      if (el.duration && Number.isFinite(el.duration)) setDuration(el.duration);
      setAudioError('');
    };
    const onError = () => {
      setAudioError('Authorized audio asset unavailable or unsupported format.');
      setIsPlaying(false);
    };

    el.addEventListener('timeupdate', onTimeUpdate);
    el.addEventListener('loadedmetadata', onLoadedMetadata);
    el.addEventListener('error', onError);

    return () => {
      el.pause();
      el.src = '';
      el.removeEventListener('timeupdate', onTimeUpdate);
      el.removeEventListener('loadedmetadata', onLoadedMetadata);
      el.removeEventListener('error', onError);
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  const persist = useCallback(
    (key, value) => {
      if (rememberPrefs) writeStorage(key, value);
    },
    [rememberPrefs]
  );

  const ensureAudioGraph = useCallback(() => {
    if (typeof window === 'undefined') return null;
    if (!ctxRef.current) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return null;
      const ctx = new AudioContextClass();

      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-14, ctx.currentTime);
      compressor.knee.setValueAtTime(16, ctx.currentTime);
      compressor.ratio.setValueAtTime(6, ctx.currentTime);
      compressor.attack.setValueAtTime(0.003, ctx.currentTime);
      compressor.release.setValueAtTime(0.18, ctx.currentTime);

      const masterGain = ctx.createGain();
      const sfxGain = ctx.createGain();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.76;

      masterGain.connect(compressor);
      sfxGain.connect(compressor);
      compressor.connect(analyser);
      analyser.connect(ctx.destination);

      const bufferSize = ctx.sampleRate;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i += 1) {
        data[i] = Math.random() * 2 - 1;
      }

      ctxRef.current = ctx;
      masterGainRef.current = masterGain;
      sfxGainRef.current = sfxGain;
      analyserRef.current = analyser;
      noiseBufferRef.current = noiseBuffer;
    }

    if (ctxRef.current.state === 'suspended') {
      ctxRef.current.resume().catch(() => {});
    }
    return ctxRef.current;
  }, []);

  // Sync gains and HTMLAudioElement volume
  useEffect(() => {
    const effectiveMusic = !musicEnabled || globalMute ? 0 : musicVolume;
    const effectiveSfx = globalMute || !sfxEnabled ? 0 : sfxVolume * 0.55;

    if (htmlAudioRef.current) {
      htmlAudioRef.current.volume = effectiveMusic;
      htmlAudioRef.current.muted = globalMute || !musicEnabled;
    }

    const ctx = ctxRef.current;
    if (!ctx || !masterGainRef.current || !sfxGainRef.current) return;
    const now = ctx.currentTime;
    masterGainRef.current.gain.setTargetAtTime(effectiveMusic, now, 0.04);
    sfxGainRef.current.gain.setTargetAtTime(effectiveSfx, now, 0.02);
  }, [musicEnabled, musicVolume, sfxEnabled, sfxVolume, globalMute, isPlaying]);

  // Procedural HYPE synthesizer
  const scheduleHypeStep = useCallback((ctx, time, step) => {
    const dest = masterGainRef.current;
    if (!dest) return;
    const idx = step % 16;

    const kick = [1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0];
    const snare = [0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0];
    const hat = [1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1];
    const bass = [73.42, null, null, 73.42, null, null, 87.31, null, null, null, 65.41, null, null, 110.0, null, 73.42];
    const synth = [293.66, null, 349.23, null, 440.0, null, null, 329.63, 293.66, null, null, 349.23, 440.0, null, 329.63, null];

    if (kick[idx]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(155, time);
      osc.frequency.exponentialRampToValueAtTime(40, time + 0.09);
      gain.gain.setValueAtTime(0.95, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.24);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(time);
      osc.stop(time + 0.25);
    }

    const bassHz = bass[idx];
    if (bassHz) {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      if (idx === 13) {
        osc.frequency.setValueAtTime(bassHz * 0.72, time);
        osc.frequency.exponentialRampToValueAtTime(bassHz, time + 0.14);
      } else {
        osc.frequency.setValueAtTime(bassHz, time);
      }
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(260, time);
      gain.gain.setValueAtTime(0.001, time);
      gain.gain.linearRampToValueAtTime(0.66, time + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.42);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      osc.start(time);
      osc.stop(time + 0.44);
    }

    if (snare[idx] && noiseBufferRef.current) {
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBufferRef.current;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2200, time);
      bp.Q.setValueAtTime(1.2, time);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.48, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.16);
      noise.connect(bp);
      bp.connect(gain);
      gain.connect(dest);
      noise.start(time);
      noise.stop(time + 0.18);
    }

    if (hat[idx] && noiseBufferRef.current) {
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBufferRef.current;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(7800, time);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(idx % 3 === 0 ? 0.17 : 0.08, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.04);
      noise.connect(hp);
      hp.connect(gain);
      gain.connect(dest);
      noise.start(time);
      noise.stop(time + 0.05);
    }

    const bellHz = synth[idx];
    if (bellHz) {
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(bellHz, time);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1250, time);
      lp.frequency.exponentialRampToValueAtTime(360, time + 0.34);
      gain.gain.setValueAtTime(0.001, time);
      gain.gain.linearRampToValueAtTime(0.11, time + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.36);
      osc.connect(lp);
      lp.connect(gain);
      gain.connect(dest);
      osc.start(time);
      osc.stop(time + 0.38);
    }
  }, []);

  // Procedural MAHARASHTRIAN DHOL-TASHA synthesizer with 5 rhythmic sections
  const scheduleMarathiStep = useCallback((ctx, time, step) => {
    const dest = masterGainRef.current;
    if (!dest) return;
    const idx = step % 16;
    const sec = getMarathiSectionForStep(step);
    setSectionName(sec);

    const dholEnable = sec !== 'BREAKDOWN';
    const tashaEnable = sec === 'BUILD-UP' || sec === 'MAIN DROP' || sec === 'FINAL BUILD';
    const lezimEnable = sec === 'MAIN DROP' || sec === 'FINAL BUILD';
    const intensity = sec === 'FINAL BUILD' ? 1.05 : sec === 'MAIN DROP' ? 0.95 : sec === 'BUILD-UP' ? 0.78 : 0.58;

    // 1. Deep Traditional Dhol (bass head + crisp rim accent)
    const dholPattern =
      sec === 'INTRO'
        ? [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0]
        : [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 0, 1];
    if (dholEnable && dholPattern[idx]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(132, time);
      osc.frequency.exponentialRampToValueAtTime(52, time + 0.13);
      gain.gain.setValueAtTime(0.92 * intensity, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.3);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(time);
      osc.stop(time + 0.32);
    }

    // 2. Powerful Tasha (high-tension crisp roll)
    const tashaPattern =
      sec === 'BUILD-UP'
        ? [0, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 1, 0, 1, 1]
        : [1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1];
    if (tashaEnable && tashaPattern[idx] && noiseBufferRef.current) {
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBufferRef.current;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(3400, time);
      bp.Q.setValueAtTime(2.1, time);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime((idx % 2 === 0 ? 0.42 : 0.28) * intensity, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.075);
      noise.connect(bp);
      bp.connect(gain);
      gain.connect(dest);
      noise.start(time);
      noise.stop(time + 0.085);
    }

    // 3. Tabla Bayan/Dayan resonant groove (prominent in Intro & Breakdown)
    const tablaPattern = [1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0];
    if (tablaPattern[idx]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const baseHz = idx % 4 === 0 ? 185 : 295;
      osc.frequency.setValueAtTime(baseHz, time);
      osc.frequency.exponentialRampToValueAtTime(baseHz * 0.78, time + 0.09);
      gain.gain.setValueAtTime(sec === 'BREAKDOWN' ? 0.45 : 0.24, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.14);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(time);
      osc.stop(time + 0.15);
    }

    // 4. Lezim-inspired metallic jingle / cymbals on off-beats
    const lezimPattern = [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0];
    if (lezimEnable && lezimPattern[idx] && noiseBufferRef.current) {
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBufferRef.current;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(9200, time);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.2 * intensity, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.09);
      noise.connect(hp);
      hp.connect(gain);
      gain.connect(dest);
      noise.start(time);
      noise.stop(time + 0.1);
    }
  }, []);

  // Playback loop (handles either external HTMLAudioElement OR procedural synth engine)
  useEffect(() => {
    const clearSynth = () => {
      if (schedulerRef.current) {
        clearInterval(schedulerRef.current);
        schedulerRef.current = null;
      }
    };

    if (!isPlaying || !musicEnabled) {
      clearSynth();
      if (htmlAudioRef.current && !htmlAudioRef.current.paused) {
        htmlAudioRef.current.pause();
      }
      return undefined;
    }

    // Case A: Authorized external/uploaded audio file is configured
    if (activeAssetUrl && htmlAudioRef.current) {
      clearSynth();
      const el = htmlAudioRef.current;
      if (el.src !== new URL(activeAssetUrl, window.location.origin).href) {
        el.src = activeAssetUrl;
      }
      const ctx = ensureAudioGraph();
      if (ctx && analyserRef.current && !mediaSourceConnectedRef.current) {
        try {
          const srcNode = ctx.createMediaElementSource(el);
          srcNode.connect(analyserRef.current);
          mediaSourceConnectedRef.current = true;
        } catch {
          // CORS or already connected; HTMLAudioElement still plays directly
        }
      }
      el.play().catch(() => {
        setAudioError('Playback blocked by browser or asset unavailable.');
        setIsPlaying(false);
      });
      return undefined;
    }

    // Case B: External-only licensed slot without an authorized file
    if (currentTrack.engineType === 'EXTERNAL_ONLY') {
      setAudioError('Licensed track asset not provided. Upload/configure an authorized MP3 in Music Lounge or switch to Original Hype Instrumental.');
      setIsPlaying(false);
      return undefined;
    }

    // Case C: Built-in original Web Audio API synthesizer
    if (htmlAudioRef.current && !htmlAudioRef.current.paused) {
      htmlAudioRef.current.pause();
    }
    const ctx = ensureAudioGraph();
    if (!ctx) return undefined;

    setDuration(currentTrack.durationSec);
    const secondsPer16th = 60 / currentTrack.bpm / 4;
    nextNoteTimeRef.current = ctx.currentTime + 0.04;

    schedulerRef.current = setInterval(() => {
      if (!ctxRef.current || ctxRef.current.state !== 'running') return;
      while (nextNoteTimeRef.current < ctxRef.current.currentTime + 0.12) {
        const s = stepRef.current;
        if (currentTrack.engineType === 'SYNTH_MARATHI') {
          scheduleMarathiStep(ctxRef.current, nextNoteTimeRef.current, s);
        } else {
          scheduleHypeStep(ctxRef.current, nextNoteTimeRef.current, s);
        }
        const totalSteps = Math.round(currentTrack.durationSec / secondsPer16th);
        setCurrentTime(((s % totalSteps) * secondsPer16th) % currentTrack.durationSec);
        nextNoteTimeRef.current += secondsPer16th;
        stepRef.current = s + 1;
      }
    }, 25);

    return clearSynth;
  }, [
    isPlaying,
    musicEnabled,
    activeAssetUrl,
    currentTrack,
    ensureAudioGraph,
    scheduleHypeStep,
    scheduleMarathiStep,
  ]);

  // Pause when browser tab becomes hidden
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) {
        wasPlayingBeforeHideRef.current = isPlaying;
        if (isPlaying) setIsPlaying(false);
      } else if (wasPlayingBeforeHideRef.current && musicEnabled && !globalMute) {
        wasPlayingBeforeHideRef.current = false;
        setIsPlaying(true);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [isPlaying, musicEnabled, globalMute]);

  const togglePlay = useCallback(() => {
    setAudioError('');
    if (!musicEnabled) {
      setMusicEnabledState(true);
      persist('ff_audio_enabled', true);
    }
    if (currentTrack.engineType === 'EXTERNAL_ONLY' && !activeAssetUrl) {
      setAudioError('Licensed track asset not provided. Configure an authorized file in Music Lounge or play FestivalFlow Original Hype.');
      return;
    }
    ensureAudioGraph();
    setIsPlaying((prev) => !prev);
  }, [musicEnabled, currentTrack.engineType, activeAssetUrl, ensureAudioGraph, persist]);

  const switchMode = useCallback(
    (nextMode) => {
      if (nextMode === mode) return;
      const wasPlaying = isPlaying;
      setIsTransitioning(true);
      setAudioError('');

      // Smooth fade-out if currently playing
      if (ctxRef.current && masterGainRef.current && wasPlaying) {
        masterGainRef.current.gain.setTargetAtTime(0, ctxRef.current.currentTime, 0.05);
      }
      if (htmlAudioRef.current && !htmlAudioRef.current.paused) {
        htmlAudioRef.current.pause();
      }
      setIsPlaying(false);

      setTimeout(() => {
        const defaultTrack = TRACK_CATALOG.find((t) => t.mode === nextMode && !t.isLicensedSlot) || TRACK_CATALOG[0];
        setModeState(nextMode);
        setTrackIdState(defaultTrack.id);
        setDuration(defaultTrack.durationSec);
        setCurrentTime(0);
        stepRef.current = 0;
        setSectionName('INTRO');
        persist('ff_audio_mode', nextMode);
        persist('ff_audio_track', defaultTrack.id);
        setIsTransitioning(false);

        // Only resume if the user already had playback active
        if (wasPlaying && musicEnabled && !globalMute) {
          setIsPlaying(true);
        }
      }, 180);
    },
    [mode, isPlaying, musicEnabled, globalMute, persist]
  );

  const selectTrack = useCallback(
    (id) => {
      const target = TRACK_CATALOG.find((t) => t.id === id);
      if (!target) return;
      const wasPlaying = isPlaying;
      setAudioError('');
      if (htmlAudioRef.current && !htmlAudioRef.current.paused) {
        htmlAudioRef.current.pause();
      }
      setIsPlaying(false);
      setModeState(target.mode);
      setTrackIdState(target.id);
      setDuration(target.durationSec);
      setCurrentTime(0);
      stepRef.current = 0;
      persist('ff_audio_mode', target.mode);
      persist('ff_audio_track', target.id);

      if (wasPlaying && (target.engineType !== 'EXTERNAL_ONLY' || customAssets[target.id])) {
        setIsPlaying(true);
      }
    },
    [isPlaying, customAssets, persist]
  );

  const nextTrack = useCallback(() => {
    const idx = TRACK_CATALOG.findIndex((t) => t.id === trackId);
    const next = TRACK_CATALOG[(idx + 1) % TRACK_CATALOG.length];
    selectTrack(next.id);
  }, [trackId, selectTrack]);

  const prevTrack = useCallback(() => {
    const idx = TRACK_CATALOG.findIndex((t) => t.id === trackId);
    const prev = TRACK_CATALOG[(idx - 1 + TRACK_CATALOG.length) % TRACK_CATALOG.length];
    selectTrack(prev.id);
  }, [trackId, selectTrack]);

  const seekTo = useCallback(
    (sec) => {
      const clamped = Math.max(0, Math.min(duration || 64, Number(sec)));
      setCurrentTime(clamped);
      if (activeAssetUrl && htmlAudioRef.current) {
        htmlAudioRef.current.currentTime = clamped;
      } else {
        const secondsPer16th = 60 / currentTrack.bpm / 4;
        stepRef.current = Math.floor(clamped / secondsPer16th);
      }
    },
    [duration, activeAssetUrl, currentTrack.bpm]
  );

  const setMusicVolume = useCallback(
    (v) => {
      const clamped = Math.max(0, Math.min(1, Number(v)));
      setMusicVolumeState(clamped);
      persist('ff_audio_volume', clamped);
      if (clamped > 0 && globalMute) {
        setGlobalMuteState(false);
        persist('ff_audio_muted', false);
      }
    },
    [globalMute, persist]
  );

  const setSfxVolume = useCallback(
    (v) => {
      const clamped = Math.max(0, Math.min(1, Number(v)));
      setSfxVolumeState(clamped);
      persist('ff_audio_sfx_volume', clamped);
    },
    [persist]
  );

  const toggleMusicEnabled = useCallback(() => {
    setMusicEnabledState((prev) => {
      const next = !prev;
      if (!next) setIsPlaying(false);
      persist('ff_audio_enabled', next);
      return next;
    });
  }, [persist]);

  const toggleGlobalMute = useCallback(() => {
    setGlobalMuteState((prev) => {
      const next = !prev;
      persist('ff_audio_muted', next);
      return next;
    });
  }, [persist]);

  const toggleSfx = useCallback(() => {
    ensureAudioGraph();
    setSfxEnabledState((prev) => {
      const next = !prev;
      persist('ff_audio_sfx', next);
      return next;
    });
  }, [ensureAudioGraph, persist]);

  const toggleRememberPrefs = useCallback(() => {
    setRememberPrefsState((prev) => {
      const next = !prev;
      writeStorage('ff_audio_remember', next);
      return next;
    });
  }, []);

  const setCustomAsset = useCallback(
    (id, urlOrDataUrl) => {
      setCustomAssetsState((prev) => {
        const next = { ...prev };
        if (urlOrDataUrl) {
          next[id] = urlOrDataUrl;
        } else {
          delete next[id];
        }
        writeStorage('ff_audio_custom_assets', next);
        return next;
      });
      setAssetStatus((prev) => ({ ...prev, [id]: urlOrDataUrl ? 'ready' : 'unavailable' }));
      setAudioError('');
    },
    []
  );

  // Subtle Web Audio UI SFX
  const playToneSfx = useCallback(
    (freqs, dur = 0.08, type = 'sine', peak = 0.22) => {
      if (!sfxEnabled || globalMute) return;
      const ctx = ensureAudioGraph();
      if (!ctx || !sfxGainRef.current) return;
      const now = ctx.currentTime;
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        const start = now + idx * (dur * 0.72);
        osc.frequency.setValueAtTime(f, start);
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(peak, start + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
        osc.connect(gain);
        gain.connect(sfxGainRef.current);
        osc.start(start);
        osc.stop(start + dur + 0.02);
      });
    },
    [sfxEnabled, globalMute, ensureAudioGraph]
  );

  const playClick = useCallback(() => playToneSfx([540], 0.04, 'triangle', 0.14), [playToneSfx]);
  const playSuccess = useCallback(() => playToneSfx([523.25, 659.25, 783.99], 0.085, 'sine', 0.2), [playToneSfx]);
  const playCertificate = useCallback(() => playToneSfx([440, 554.37, 659.25, 880], 0.11, 'triangle', 0.22), [playToneSfx]);
  const playQrScan = useCallback(() => playToneSfx([880, 1174.66], 0.07, 'sine', 0.18), [playToneSfx]);
  const playVolunteerAssigned = useCallback(() => playToneSfx([493.88, 659.25, 987.77], 0.09, 'sine', 0.2), [playToneSfx]);
  const playTaskCompleted = useCallback(() => playToneSfx([587.33, 739.99, 880], 0.08, 'triangle', 0.18), [playToneSfx]);
  const playEmergencyAlert = useCallback(() => playToneSfx([680, 520, 680], 0.1, 'sawtooth', 0.14), [playToneSfx]);

  const getFrequencyData = useCallback(() => {
    if (!isPlaying || globalMute || !musicEnabled || !analyserRef.current) {
      return [0.16, 0.28, 0.22, 0.36, 0.24, 0.42, 0.28, 0.18, 0.32, 0.24, 0.18, 0.26, 0.34, 0.22, 0.28, 0.2];
    }
    analyserRef.current.getByteFrequencyData(freqArrayRef.current);
    const out = [];
    for (let i = 0; i < 16; i += 1) {
      const v = freqArrayRef.current[i] || 0;
      out.push(Math.max(0.12, Math.min(1, v / 220)));
    }
    return out;
  }, [isPlaying, globalMute, musicEnabled]);

  const value = useMemo(
    () => ({
      modes: MUSIC_MODES,
      tracks: TRACK_CATALOG,
      marathiSections: MARATHI_SECTIONS,
      mode,
      currentModeInfo: MUSIC_MODES[mode] || MUSIC_MODES.HYPE,
      currentTrack,
      trackId,
      isPlaying,
      isTransitioning,
      musicEnabled,
      musicVolume,
      sfxEnabled,
      sfxVolume,
      globalMute,
      rememberPrefs,
      currentTime,
      duration,
      sectionName,
      customAssets,
      activeAssetUrl,
      assetStatus,
      audioError,
      reducedMotion,
      // Backward compatibility aliases
      volume: musicVolume,
      muted: globalMute,
      silentMode: globalMute,
      setVolume: setMusicVolume,
      toggleMute: toggleGlobalMute,
      toggleSilentMode: toggleGlobalMute,
      // Actions
      togglePlay,
      switchMode,
      selectTrack,
      nextTrack,
      prevTrack,
      seekTo,
      setMusicVolume,
      setSfxVolume,
      toggleMusicEnabled,
      toggleGlobalMute,
      toggleSfx,
      toggleRememberPrefs,
      setCustomAsset,
      playClick,
      playSuccess,
      playCertificate,
      playQrScan,
      playVolunteerAssigned,
      playTaskCompleted,
      playEmergencyAlert,
      getFrequencyData,
    }),
    [
      mode,
      currentTrack,
      trackId,
      isPlaying,
      isTransitioning,
      musicEnabled,
      musicVolume,
      sfxEnabled,
      sfxVolume,
      globalMute,
      rememberPrefs,
      currentTime,
      duration,
      sectionName,
      customAssets,
      activeAssetUrl,
      assetStatus,
      audioError,
      reducedMotion,
      togglePlay,
      switchMode,
      selectTrack,
      nextTrack,
      prevTrack,
      seekTo,
      setMusicVolume,
      setSfxVolume,
      toggleMusicEnabled,
      toggleGlobalMute,
      toggleSfx,
      toggleRememberPrefs,
      setCustomAsset,
      playClick,
      playSuccess,
      playCertificate,
      playQrScan,
      playVolunteerAssigned,
      playTaskCompleted,
      playEmergencyAlert,
      getFrequencyData,
    ]
  );

  return <AudioCtx.Provider value={value}>{children}</AudioCtx.Provider>;
}

export function SoundEffectsProvider({ children }) {
  return <>{children}</>;
}

export function useAudio() {
  const ctx = useContext(AudioCtx);
  if (!ctx) {
    return {
      modes: MUSIC_MODES,
      tracks: TRACK_CATALOG,
      marathiSections: MARATHI_SECTIONS,
      mode: 'HYPE',
      currentModeInfo: MUSIC_MODES.HYPE,
      currentTrack: TRACK_CATALOG[0],
      trackId: TRACK_CATALOG[0].id,
      isPlaying: false,
      isTransitioning: false,
      musicEnabled: true,
      musicVolume: 0.45,
      sfxEnabled: false,
      sfxVolume: 0.5,
      globalMute: false,
      rememberPrefs: true,
      currentTime: 0,
      duration: 64,
      sectionName: 'INTRO',
      customAssets: {},
      activeAssetUrl: null,
      assetStatus: {},
      audioError: '',
      reducedMotion: false,
      volume: 0.45,
      muted: false,
      silentMode: false,
      setVolume: () => {},
      toggleMute: () => {},
      toggleSilentMode: () => {},
      togglePlay: () => {},
      switchMode: () => {},
      selectTrack: () => {},
      nextTrack: () => {},
      prevTrack: () => {},
      seekTo: () => {},
      setMusicVolume: () => {},
      setSfxVolume: () => {},
      toggleMusicEnabled: () => {},
      toggleGlobalMute: () => {},
      toggleSfx: () => {},
      toggleRememberPrefs: () => {},
      setCustomAsset: () => {},
      playClick: () => {},
      playSuccess: () => {},
      playCertificate: () => {},
      playQrScan: () => {},
      playVolunteerAssigned: () => {},
      playTaskCompleted: () => {},
      playEmergencyAlert: () => {},
      getFrequencyData: () => new Array(16).fill(0.22),
    };
  }
  return ctx;
}

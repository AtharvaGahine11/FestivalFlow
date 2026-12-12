import React, { useEffect, useState } from 'react';
import { useAudio } from '../hooks/AudioContext';

export function Waveform({ barCount = 16, height = 28, compact = false }) {
  const { isPlaying, globalMute, musicEnabled, mode, reducedMotion, getFrequencyData } = useAudio();
  const [bars, setBars] = useState(() => getFrequencyData().slice(0, barCount));

  const isMarathi = mode === 'MARATHI';
  const activeColor = isMarathi ? '#f97316' : '#8b5cf6';
  const peakColor = isMarathi ? '#fbbf24' : '#dc2626';

  useEffect(() => {
    const active = isPlaying && !globalMute && musicEnabled && !reducedMotion;
    if (!active) {
      setBars(getFrequencyData().slice(0, barCount));
      return undefined;
    }
    let rafId = null;
    let last = 0;
    const tick = (ts) => {
      if (ts - last > (isMarathi ? 68 : 50)) {
        setBars(getFrequencyData().slice(0, barCount));
        last = ts;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isPlaying, globalMute, musicEnabled, reducedMotion, isMarathi, barCount, getFrequencyData]);

  const active = isPlaying && !globalMute && musicEnabled;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: isMarathi ? 'center' : 'flex-end',
        gap: compact ? 2.5 : 3.5,
        height,
        width: '100%',
      }}
      aria-hidden="true"
    >
      {bars.map((val, idx) => {
        const pct = Math.round((active ? val : 0.16 + (idx % 3) * 0.06) * 100);
        return (
          <div
            key={idx}
            style={{
              flex: 1,
              height: `${pct}%`,
              minHeight: 3,
              borderRadius: isMarathi ? 999 : 2,
              background: active
                ? idx % 4 === 0
                  ? peakColor
                  : activeColor
                : 'rgba(255,255,255,0.16)',
              transition: reducedMotion ? 'none' : isMarathi ? 'height 95ms ease-out' : 'height 55ms linear',
            }}
          />
        );
      })}
    </div>
  );
}

export default function AudioVisualizer({ height = 44, barCount = 16 }) {
  const { isPlaying, globalMute, musicEnabled, mode } = useAudio();
  const isMarathi = mode === 'MARATHI';
  const active = isPlaying && !globalMute && musicEnabled;

  return (
    <div
      style={{
        padding: '10px 12px',
        borderRadius: 12,
        background: isMarathi ? 'rgba(249, 115, 22, 0.06)' : 'rgba(139, 92, 246, 0.06)',
        border: `1px solid ${active ? (isMarathi ? 'rgba(251, 191, 36, 0.32)' : 'rgba(139, 92, 246, 0.34)') : 'rgba(255,255,255,0.08)'}`,
        boxShadow: active
          ? isMarathi
            ? '0 0 24px rgba(249, 115, 22, 0.16)'
            : '0 0 24px rgba(139, 92, 246, 0.2)'
          : 'none',
      }}
    >
      <Waveform barCount={barCount} height={height} />
    </div>
  );
}

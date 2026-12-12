import React from 'react';
import { QrCode } from 'lucide-react';

const STYLES = {
  TPL_LUXURY_BLACK_GOLD: {
    bg: 'linear-gradient(145deg, #0b0c10, #14161f)',
    outerBorder: '#d4af37',
    innerBorder: 'rgba(212, 175, 55, 0.5)',
    titleColor: '#faf5e6',
    accent: '#d4af37',
    body: '#d1d5db',
    muted: '#b4964b',
    ribbon: null,
  },
  TPL_CLASSIC_IVORY_NAVY: {
    bg: '#faf6ee',
    outerBorder: '#0f172a',
    innerBorder: '#c59d3b',
    titleColor: '#0f172a',
    accent: '#c59d3b',
    body: '#334155',
    muted: '#64748b',
    ribbon: null,
  },
  TPL_FESTIVALFLOW_SIGNATURE: {
    bg: 'linear-gradient(145deg, #0d0a1a, #171033)',
    outerBorder: '#8b5cf6',
    innerBorder: 'rgba(196, 255, 62, 0.55)',
    titleColor: '#f5f7ff',
    accent: '#c4ff3e',
    body: '#cbd5e1',
    muted: '#a78bfa',
    ribbon: 'top',
  },
  TPL_EMERALD_RECOGNITION: {
    bg: '#f8fbf9',
    outerBorder: '#059669',
    innerBorder: '#c59d3b',
    titleColor: '#064e3b',
    accent: '#059669',
    body: '#374151',
    muted: '#6b7280',
    ribbon: 'left',
  },
};

export default function CertificatePreview({
  templateId = 'TPL_LUXURY_BLACK_GOLD',
  certificateType = 'Certificate of Appreciation',
  recipientName = 'Atharva',
  department = 'Stage Management',
  roleTitle = 'Lead Coordinator',
  festivalName = 'UtsavTech Annual Cultural & Tech Fest 2026',
  festivalDates = '2026-12-18',
  message = 'In recognition of their valuable contribution, dedication, teamwork, and commitment towards making the festival a memorable success.',
  signatoryName = 'Authorized Festival Signatory',
  signatoryDesignation = 'Event Operations Lead',
  logoDataUrl = '',
  signatureDataUrl = '',
  certificateCode = 'FF-CERT-PREVIEW',
}) {
  const s = STYLES[templateId] || STYLES.TPL_LUXURY_BLACK_GOLD;

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        aspectRatio: '1.414 / 1',
        background: s.bg,
        borderRadius: 12,
        padding: 18,
        overflow: 'hidden',
        boxShadow: '0 18px 42px rgba(0,0,0,0.45)',
        color: s.titleColor,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {s.ribbon === 'top' && (
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 8, background: 'linear-gradient(90deg, #8b5cf6, #c4ff3e)' }} />
      )}
      {s.ribbon === 'left' && (
        <div style={{ position: 'absolute', top: 0, left: 0, bottom: 0, width: 12, background: '#059669' }} />
      )}

      {/* Outer + Inner Frame */}
      <div
        style={{
          flex: 1,
          border: `2px solid ${s.outerBorder}`,
          padding: 6,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div
          style={{
            flex: 1,
            border: `1px solid ${s.innerBorder}`,
            padding: '18px 26px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            position: 'relative',
          }}
        >
          {/* Official Seal */}
          <div
            style={{
              position: 'absolute',
              top: 14,
              right: 18,
              width: 48,
              height: 48,
              borderRadius: '50%',
              border: `2px solid ${s.accent}`,
              display: 'grid',
              placeItems: 'center',
              fontSize: 7.5,
              fontWeight: 800,
              textAlign: 'center',
              color: s.accent,
              lineHeight: 1.1,
            }}
          >
            OFFICIAL
            <br />
            VERIFIED
          </div>

          {/* Header */}
          <div style={{ textAlign: 'center' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              {logoDataUrl && (
                <img src={logoDataUrl} alt="Event logo" style={{ height: 22, objectFit: 'contain' }} />
              )}
              <span style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: '0.18em', color: s.accent }}>
                FESTIVALFLOW • EVENT RECOGNITION
              </span>
            </div>
            <h2
              style={{
                margin: 0,
                fontSize: 'clamp(16px, 2.3vw, 24px)',
                fontWeight: 800,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: s.titleColor,
              }}
            >
              {certificateType}
            </h2>
            <div style={{ width: 110, height: 2, background: s.accent, margin: '8px auto 0' }} />
          </div>

          {/* Recipient & Message */}
          <div style={{ textAlign: 'center', padding: '4px 12px' }}>
            <div style={{ fontSize: 11, color: s.body, marginBottom: 4 }}>
              This certificate is proudly presented to
            </div>
            <div
              className="display-font"
              style={{
                fontSize: 'clamp(20px, 2.8vw, 30px)',
                fontWeight: 800,
                color: s.accent,
                marginBottom: 6,
              }}
            >
              {recipientName}
            </div>
            <p style={{ margin: '0 auto', maxWidth: 460, fontSize: 11, color: s.body, lineHeight: 1.5 }}>
              {message}
            </p>
            <div style={{ marginTop: 10, fontSize: 10.5, fontWeight: 600, color: s.titleColor }}>
              Department: {department} &nbsp;|&nbsp; Role: {roleTitle} &nbsp;|&nbsp; Event: {festivalName} ({festivalDates})
            </div>
          </div>

          {/* Footer: Signatory + QR */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16 }}>
            <div style={{ textAlign: 'center', minWidth: 150 }}>
              {signatureDataUrl ? (
                <img src={signatureDataUrl} alt="Authorized signature" style={{ height: 28, objectFit: 'contain', marginBottom: 2 }} />
              ) : (
                <div style={{ height: 22 }} />
              )}
              <div style={{ borderTop: `1px solid ${s.muted}`, paddingTop: 4, fontSize: 10.5, fontWeight: 700, color: s.titleColor }}>
                {signatoryName || 'Authorized Signatory'}
              </div>
              <div style={{ fontSize: 9.5, color: s.muted }}>{signatoryDesignation}</div>
            </div>

            <div style={{ textAlign: 'center', fontSize: 9, color: s.muted }}>
              <div className="mono">{certificateCode}</div>
            </div>

            <div style={{ textAlign: 'center' }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 6,
                  background: '#fff',
                  color: '#090b12',
                  display: 'grid',
                  placeItems: 'center',
                  margin: '0 auto 2px',
                }}
              >
                <QrCode size={32} />
              </div>
              <div style={{ fontSize: 8.5, color: s.muted }}>Scan to Verify</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

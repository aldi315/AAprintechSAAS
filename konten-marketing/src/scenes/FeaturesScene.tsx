import type { ReactNode } from 'react'
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion'
import { fadeUp, typed } from '../anim'
import { BODY_FONT, NF_MUTED, NF_RED, NF_SURFACE, SAMPLE_SUBDOMAIN } from '../theme'

const icon = (d: ReactNode) => (
  <svg width={56} height={56} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {d}
  </svg>
)

const FEATURES = [
  {
    title: 'RSVP & Ucapan',
    description: 'Konfirmasi kehadiran dan doa tamu tersimpan otomatis.',
    icon: icon(<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />),
  },
  {
    title: 'Check-in dengan QR',
    description: 'Setiap tamu punya QR unik, buku tamu terisi sendiri.',
    icon: icon(
      <>
        <rect x="3" y="3" width="7" height="7" />
        <rect x="14" y="3" width="7" height="7" />
        <rect x="3" y="14" width="7" height="7" />
        <path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3" />
      </>,
    ),
  },
  {
    title: 'Acara & Peta',
    description: 'Jadwal akad dan resepsi lengkap dengan petunjuk arah.',
    icon: icon(
      <>
        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
        <circle cx="12" cy="10" r="3" />
      </>,
    ),
  },
  {
    title: 'Musik & Amplop Digital',
    description: 'Lagu favorit kalian dan rekening hadiah dalam satu tautan.',
    icon: icon(
      <>
        <path d="M9 18V5l12-2v13" />
        <circle cx="6" cy="18" r="3" />
        <circle cx="18" cy="16" r="3" />
      </>,
    ),
  },
]

/** Fitur utama aaprintech + demo subdomain milik sendiri. */
export function FeaturesScene() {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()

  const url = typed(SAMPLE_SUBDOMAIN, frame, 20, 0.7)
  const caretOn = Math.floor(frame / 12) % 2 === 0

  return (
    <AbsoluteFill style={{ backgroundColor: '#000', fontFamily: BODY_FONT, color: '#fff', padding: '0 80px', justifyContent: 'center' }}>
      <div style={fadeUp(frame, fps, 0)}>
        <p style={{ fontSize: 32, letterSpacing: '0.25em', color: NF_RED, fontWeight: 900, margin: 0, textTransform: 'uppercase' }}>
          Bukan sekadar undangan
        </p>
        <h2 style={{ fontSize: 88, fontWeight: 900, margin: '10px 0 56px', lineHeight: 1.05 }}>
          Link undangan
          <br />
          atas nama kalian
        </h2>
      </div>

      <div
        style={{
          ...fadeUp(frame, fps, 10),
          display: 'flex',
          alignItems: 'center',
          gap: 22,
          background: NF_SURFACE,
          border: '2px solid #333',
          borderRadius: 999,
          padding: '28px 40px',
          marginBottom: 80,
          fontSize: 44,
          fontWeight: 700,
        }}
      >
        <svg width={40} height={40} viewBox="0 0 24 24" fill="none" stroke="#46D369" strokeWidth={2.4} aria-hidden>
          <rect x="4" y="11" width="16" height="10" rx="2" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </svg>
        <span>
          {url}
          <span style={{ opacity: caretOn ? 1 : 0, color: NF_RED }}>|</span>
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 48 }}>
        {FEATURES.map((f, i) => (
          <div key={f.title} style={{ ...fadeUp(frame, fps, 34 + i * 10, 60), display: 'flex', alignItems: 'center', gap: 36 }}>
            <div
              style={{
                width: 112,
                height: 112,
                borderRadius: 20,
                background: `linear-gradient(135deg, ${NF_RED}, #7a050b)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {f.icon}
            </div>
            <div>
              <p style={{ fontSize: 46, fontWeight: 700, margin: 0 }}>{f.title}</p>
              <p style={{ fontSize: 32, color: NF_MUTED, margin: '8px 0 0', lineHeight: 1.35 }}>{f.description}</p>
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  )
}

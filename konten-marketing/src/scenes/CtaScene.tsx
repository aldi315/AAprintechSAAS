import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
import { fadeUp, typed } from '../anim'
import { NikahflixLogo, PlayIcon } from '../components'
import { BODY_FONT, DOMAIN, IMAGES, NF_GOLD, NF_MUTED, NF_RED, NF_SURFACE } from '../theme'

/** Penutup: ajakan membuat undangan di aaprintech.com. */
export function CtaScene() {
  const frame = useCurrentFrame()
  const { fps, durationInFrames } = useVideoConfig()

  const bgZoom = interpolate(frame, [0, durationInFrames], [1.05, 1.2])
  const pulse = 1 + 0.035 * Math.sin((frame / fps) * Math.PI * 2)
  const domain = typed(DOMAIN, frame, 30, 0.6)

  return (
    <AbsoluteFill style={{ backgroundColor: '#000', fontFamily: BODY_FONT, color: '#fff', overflow: 'hidden' }}>
      <AbsoluteFill style={{ opacity: 0.35 }}>
        <Img src={IMAGES.closing} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${bgZoom})`, filter: 'blur(6px)' }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: 'linear-gradient(to bottom, #000 0%, rgba(0,0,0,0.55) 40%, rgba(0,0,0,0.55) 60%, #000 100%)' }} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 40% at 50% 55%, ${NF_RED}40, transparent 70%)` }} />

      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '0 80px' }}>
        <div style={fadeUp(frame, fps, 0)}>
          <NikahflixLogo size={120} />
        </div>
        <p style={{ ...fadeUp(frame, fps, 6), fontSize: 40, color: '#D2D2D2', margin: '30px 0 20px' }}>Season pernikahanmu dimulai di sini.</p>
        <h2 style={{ ...fadeUp(frame, fps, 12), fontSize: 110, fontWeight: 900, lineHeight: 1.02, margin: '0 0 70px' }}>
          Buat Undangan
          <br />
          <span style={{ color: NF_RED }}>Nikahflix</span>-mu
        </h2>

        <div
          style={{
            ...fadeUp(frame, fps, 22),
            display: 'flex',
            alignItems: 'center',
            gap: 24,
            background: NF_SURFACE,
            border: `3px solid ${NF_RED}`,
            borderRadius: 999,
            padding: '30px 64px',
            fontSize: 64,
            fontWeight: 900,
            minWidth: 760,
            justifyContent: 'center',
            marginBottom: 60,
          }}
        >
          <svg width={52} height={52} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2} aria-hidden>
            <circle cx="12" cy="12" r="10" />
            <path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20" />
          </svg>
          <span>{domain || ' '}</span>
        </div>

        <div style={{ ...fadeUp(frame, fps, 44), display: 'flex', gap: 30, marginBottom: 70, fontSize: 36 }}>
          <span style={{ padding: '16px 34px', borderRadius: 10, border: '2px solid #444' }}>
            Mulai <b>Gratis</b>
          </span>
          <span style={{ padding: '16px 34px', borderRadius: 10, border: `2px solid ${NF_GOLD}`, color: NF_GOLD }}>
            Premium <b>Rp 149rb</b>
          </span>
        </div>

        <div style={fadeUp(frame, fps, 54)}>
          <div
            style={{
              transform: `scale(${pulse})`,
              display: 'flex',
              alignItems: 'center',
              gap: 20,
              background: NF_RED,
              borderRadius: 12,
              padding: '34px 80px',
              fontSize: 40,
              fontWeight: 900,
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
              boxShadow: `0 20px 60px ${NF_RED}80`,
            }}
          >
            <PlayIcon size={40} /> Buat Sekarang
          </div>
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 150 }}>
        <div style={{ ...fadeUp(frame, fps, 64), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
          <Img src={staticFile('aaprintech-logo.webp')} style={{ width: 520 }} />
          <p style={{ fontSize: 26, color: NF_MUTED, margin: 0, letterSpacing: '0.2em', textTransform: 'uppercase' }}>Undangan digital pernikahan</p>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  )
}

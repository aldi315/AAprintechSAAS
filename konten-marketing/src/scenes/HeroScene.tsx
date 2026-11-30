import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from 'remotion'
import { fadeUp } from '../anim'
import { Badge, NikahflixLogo, PlayIcon } from '../components'
import { BODY_FONT, COUPLE, IMAGES, NF_GREEN, NF_MUTED, NF_RED } from '../theme'

// Sisa waktu awal countdown (deterministik agar hasil render selalu sama)
const START_SECONDS = 13 * 86400 + 4 * 3600 + 21 * 60 + 37

/** Banner hero ala halaman judul film: backdrop, judul, badge, countdown, metadata. */
export function HeroScene() {
  const frame = useCurrentFrame()
  const { fps, durationInFrames } = useVideoConfig()

  const zoom = interpolate(frame, [0, durationInFrames], [1.18, 1.02])
  const left = START_SECONDS - Math.floor(frame / fps)
  const countdown = [
    [Math.floor(left / 86400), 'Days'],
    [Math.floor((left / 3600) % 24), 'Hours'],
    [Math.floor((left / 60) % 60), 'Minutes'],
    [left % 60, 'Seconds'],
  ] as const

  return (
    <AbsoluteFill style={{ backgroundColor: '#000', fontFamily: BODY_FONT, color: '#fff', overflow: 'hidden' }}>
      <AbsoluteFill style={{ height: 1350 }}>
        <Img src={IMAGES.banner} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom})` }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: 'linear-gradient(to top, #000 32%, rgba(0,0,0,0.7) 50%, transparent 75%)' }} />
      <AbsoluteFill style={{ background: 'linear-gradient(to right, rgba(0,0,0,0.6), transparent 60%)' }} />

      <AbsoluteFill style={{ justifyContent: 'flex-end', padding: '0 80px 170px' }}>
        <div style={fadeUp(frame, fps, 6)}>
          <NikahflixLogo size={130} />
          <h1 style={{ fontSize: 104, fontWeight: 900, lineHeight: 1.02, margin: '10px 0 44px', textShadow: '0 6px 30px rgba(0,0,0,0.6)' }}>
            {COUPLE.groom} &amp; {COUPLE.bride}:<br />Menuju Hari H
          </h1>
        </div>

        <div style={{ ...fadeUp(frame, fps, 18), display: 'flex', alignItems: 'center', gap: 32, marginBottom: 50 }}>
          <Badge>Coming Soon</Badge>
          <span style={{ fontSize: 40, fontWeight: 700 }}>{COUPLE.dateLabel}</span>
        </div>

        <div style={{ ...fadeUp(frame, fps, 28), display: 'flex', gap: 60, marginBottom: 60 }}>
          {countdown.map(([value, label]) => (
            <div key={label} style={{ textAlign: 'center' }}>
              <p style={{ fontSize: 96, fontWeight: 900, margin: 0, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>
                {String(value).padStart(2, '0')}
              </p>
              <p style={{ fontSize: 28, margin: '10px 0 0', opacity: 0.8 }}>{label}</p>
            </div>
          ))}
        </div>

        <div style={{ ...fadeUp(frame, fps, 40), display: 'flex', alignItems: 'center', gap: 26, fontSize: 36, marginBottom: 40 }}>
          <span style={{ color: NF_GREEN, fontWeight: 900 }}>100% match</span>
          <span style={{ backgroundColor: '#333', padding: '4px 14px', fontSize: 28, fontWeight: 700, borderRadius: 4 }}>SU</span>
          <span style={{ color: NF_MUTED }}>{COUPLE.year}</span>
          <span style={{ color: NF_MUTED }}>1h 26m</span>
          <span style={{ border: `2px solid ${NF_MUTED}`, color: NF_MUTED, padding: '0 10px', fontSize: 24, fontWeight: 700, borderRadius: 4 }}>HD</span>
        </div>

        <div
          style={{
            ...fadeUp(frame, fps, 52),
            backgroundColor: NF_RED,
            borderRadius: 10,
            padding: '30px 0',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 18,
            fontSize: 32,
            fontWeight: 900,
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
          }}
        >
          <PlayIcon size={34} /> Coming Soon on {COUPLE.dateLabelEn}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  )
}

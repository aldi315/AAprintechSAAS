import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import { fadeUp } from '../anim'
import { BODY_FONT, DISPLAY_FONT, DOMAIN, NF_MUTED, NF_RED } from '../theme'

const LETTERS = 'NIKAHFLIX'.split('')

/** Pembuka: logo NIKAHFLIX muncul huruf demi huruf dengan cahaya merah. */
export function IntroScene() {
  const frame = useCurrentFrame()
  const { fps, durationInFrames } = useVideoConfig()

  const glow = interpolate(frame, [0, 30, durationInFrames], [0, 1, 0.7], { extrapolateRight: 'clamp' })
  const zoom = interpolate(frame, [0, durationInFrames], [1, 1.12])

  // Garis cahaya merah yang menyapu dari kiri ke kanan
  const sweep = interpolate(frame, [8, 40], [-120, 120], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })

  return (
    <AbsoluteFill style={{ backgroundColor: '#000', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 70% 30% at 50% 50%, ${NF_RED}55, transparent 70%)`,
          opacity: glow,
        }}
      />
      <AbsoluteFill
        style={{
          background: `linear-gradient(100deg, transparent 40%, ${NF_RED}AA 50%, transparent 60%)`,
          transform: `translateX(${sweep}%)`,
          mixBlendMode: 'screen',
          opacity: 0.6,
        }}
      />

      <div style={{ transform: `scale(${zoom})`, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ display: 'flex' }}>
          {LETTERS.map((ch, i) => {
            const p = spring({ frame: frame - i * 3, fps, config: { damping: 14, stiffness: 120 } })
            return (
              <span
                key={i}
                style={{
                  fontFamily: DISPLAY_FONT,
                  fontSize: 230,
                  color: NF_RED,
                  lineHeight: 1,
                  letterSpacing: '0.02em',
                  display: 'inline-block',
                  opacity: Math.min(1, p * 1.4),
                  transform: `translateY(${(1 - p) * -80}px) scale(${1.6 - 0.6 * p})`,
                  filter: `blur(${Math.max(0, 1 - p) * 12}px)`,
                  textShadow: `0 0 ${40 * glow}px ${NF_RED}AA`,
                }}
              >
                {ch}
              </span>
            )
          })}
        </div>

        <p
          style={{
            ...fadeUp(frame, fps, 38),
            fontFamily: BODY_FONT,
            fontWeight: 700,
            fontSize: 46,
            color: '#fff',
            margin: '30px 0 0',
            letterSpacing: '0.08em',
          }}
        >
          Undangan Digital ala Streaming
        </p>
        <p
          style={{
            ...fadeUp(frame, fps, 50),
            fontFamily: BODY_FONT,
            fontSize: 34,
            color: NF_MUTED,
            margin: '18px 0 0',
            letterSpacing: '0.3em',
            textTransform: 'uppercase',
          }}
        >
          by {DOMAIN}
        </p>
      </div>
    </AbsoluteFill>
  )
}

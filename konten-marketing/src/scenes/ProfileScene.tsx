import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import { fadeUp } from '../anim'
import { NikahflixLogo, PlayIcon, SmileFace } from '../components'
import { BODY_FONT, COUPLE, NF_GOLD, NF_RED } from '../theme'

function ProfileTile({ name, color, delay, selected }: { name: string; color: string; delay: number; selected: number }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  return (
    <div style={{ ...fadeUp(frame, fps, delay, 60), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28 }}>
      <div
        style={{
          width: 330,
          height: 330,
          borderRadius: 18,
          background: `linear-gradient(180deg, ${color}, ${color}CC)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: `0 0 0 ${8 * selected}px #fff, 0 30px 60px rgba(0,0,0,0.6)`,
          transform: `scale(${1 + 0.06 * selected})`,
        }}
      >
        <SmileFace size={250} />
      </div>
      <p style={{ fontFamily: BODY_FONT, fontSize: 56, fontWeight: 700, color: `rgba(255,255,255,${0.75 + 0.25 * selected})`, margin: 0 }}>
        {name}
      </p>
    </div>
  )
}

/** Layar "Siapa yang Menikah?" — meniru CoverScreen Nikahflix. */
export function ProfileScene() {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()

  const selected = spring({ frame: frame - 45, fps, config: { damping: 18 } })
  const press = interpolate(frame, [92, 98, 106], [1, 0.93, 1.04], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
  const pressed = interpolate(frame, [96, 104], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#000',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 70px',
        textAlign: 'center',
        fontFamily: BODY_FONT,
        color: '#fff',
      }}
    >
      <div style={fadeUp(frame, fps, 0)}>
        <NikahflixLogo size={150} />
      </div>
      <p style={{ ...fadeUp(frame, fps, 8), fontSize: 54, margin: '24px 0 110px' }}>Siapa yang Menikah?</p>

      <div style={{ display: 'flex', gap: 90, marginBottom: 110 }}>
        <ProfileTile name={COUPLE.groom} color={NF_RED} delay={16} selected={selected} />
        <ProfileTile name={COUPLE.bride} color={NF_GOLD} delay={24} selected={selected} />
      </div>

      <div style={{ ...fadeUp(frame, fps, 40), marginBottom: 80 }}>
        <p style={{ fontSize: 30, letterSpacing: '0.25em', textTransform: 'uppercase', opacity: 0.9, margin: 0 }}>Special invite to :</p>
        <p style={{ fontSize: 66, fontWeight: 700, color: NF_RED, margin: '18px 0 8px' }}>Tamu Undangan</p>
        <p style={{ fontSize: 28, letterSpacing: '0.2em', opacity: 0.8, margin: 0 }}>Di tempat</p>
      </div>

      <div style={fadeUp(frame, fps, 56)}>
        <div
          style={{
            transform: `scale(${press})`,
            display: 'flex',
            alignItems: 'center',
            gap: 20,
            padding: '30px 70px',
            borderRadius: 10,
            border: `3px solid ${NF_RED}`,
            backgroundColor: `rgba(229, 9, 20, ${0.2 + 0.8 * pressed})`,
            fontSize: 34,
            fontWeight: 900,
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
          }}
        >
          <PlayIcon size={36} />
          Buka Undangan
        </div>
      </div>
    </AbsoluteFill>
  )
}

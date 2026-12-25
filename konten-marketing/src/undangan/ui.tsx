import type { CSSProperties, ReactNode } from 'react'
import { AbsoluteFill, Img, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import { C, FONT } from './data'

/** Spring 0..1 mulai pada frame `delay` */
export function useEnter(delay = 0, damping = 16) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  return spring({ frame: frame - delay, fps, config: { damping, mass: 0.7 } })
}

export function Rise({ delay = 0, distance = 60, style, children }: { delay?: number; distance?: number; style?: CSSProperties; children: ReactNode }) {
  const p = useEnter(delay, 200)
  return <div style={{ ...style, opacity: p, transform: `translateY(${(1 - p) * distance}px)` }}>{children}</div>
}

export function Screen({ dark, children }: { dark?: boolean; children: ReactNode }) {
  const frame = useCurrentFrame()
  return (
    <AbsoluteFill
      style={{
        fontFamily: FONT,
        color: dark ? '#fff' : C.brown,
        background: dark
          ? `linear-gradient(160deg, #4A300B 0%, ${C.dark} 55%, #1A1006 100%)`
          : `linear-gradient(170deg, ${C.cream} 0%, #FFF3CF 55%, ${C.sand} 100%)`,
        overflow: 'hidden',
      }}
    >
      {/* Cahaya emas yang bergerak pelan supaya latar tidak diam */}
      <div
        style={{
          position: 'absolute',
          width: 1100,
          height: 1100,
          right: -450 + Math.sin(frame / 45) * 60,
          top: -420 + Math.cos(frame / 55) * 50,
          background: `radial-gradient(circle, ${dark ? 'rgba(226,178,28,0.30)' : 'rgba(255,206,84,0.55)'} 0%, transparent 65%)`,
        }}
      />
      {children}
    </AbsoluteFill>
  )
}

/** Judul adegan, di bawah area nama akun pada tampilan status */
export function Heading({ title, sub, dark }: { title: ReactNode; sub?: ReactNode; dark?: boolean }) {
  return (
    <div style={{ position: 'absolute', top: 200, left: 70, right: 70, textAlign: 'center' }}>
      <Rise delay={4}>
        <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.08, letterSpacing: '-0.03em' }}>{title}</div>
      </Rise>
      {sub && (
        <Rise delay={12}>
          <div style={{ marginTop: 26, fontSize: 40, fontWeight: 500, lineHeight: 1.35, color: dark ? C.soft : C.body }}>{sub}</div>
        </Rise>
      )}
    </div>
  )
}

export function Phone({ width, children, style }: { width: number; children: ReactNode; style?: CSSProperties }) {
  const pad = width * 0.028
  return (
    <div
      style={{
        width,
        padding: pad,
        borderRadius: width * 0.13,
        backgroundColor: '#22180A',
        boxShadow: '0 50px 90px -35px rgba(36,23,10,0.65)',
        ...style,
      }}
    >
      <div style={{ position: 'relative', overflow: 'hidden', borderRadius: width * 0.105, height: ((width - pad * 2) * 844) / 390 }}>{children}</div>
    </div>
  )
}

export const fill: CSSProperties = { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }

export function Cover({ src, width }: { src: string; width: number }) {
  return (
    <Phone width={width}>
      <Img src={src} style={fill} />
    </Phone>
  )
}

export function Chip({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <div style={{ display: 'inline-block', whiteSpace: 'nowrap', padding: '18px 34px', borderRadius: 999, fontSize: 36, fontWeight: 700, backgroundColor: '#fff', color: C.brown, boxShadow: '0 18px 40px -18px rgba(58,37,8,0.55)', ...style }}>
      {children}
    </div>
  )
}

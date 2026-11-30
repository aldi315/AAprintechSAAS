import type { CSSProperties, ReactNode } from 'react'
import { DISPLAY_FONT, NF_RED } from './theme'

export function NikahflixLogo({ size = 120, color = NF_RED, style }: { size?: number; color?: string; style?: CSSProperties }) {
  return (
    <span
      style={{
        fontFamily: DISPLAY_FONT,
        fontSize: size,
        color,
        letterSpacing: '0.04em',
        lineHeight: 1,
        textTransform: 'uppercase',
        textShadow: '0 4px 24px rgba(0,0,0,0.6)',
        display: 'inline-block',
        ...style,
      }}
    >
      NIKAHFLIX
    </span>
  )
}

export function Badge({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <span
      style={{
        backgroundColor: NF_RED,
        color: '#fff',
        fontWeight: 900,
        fontSize: 30,
        letterSpacing: '0.15em',
        textTransform: 'uppercase',
        padding: '14px 30px',
        borderRadius: 8,
        ...style,
      }}
    >
      {children}
    </span>
  )
}

export function PlayIcon({ size = 40, color = '#fff' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <path d="M7 4.5v15l12.5-7.5z" fill={color} />
    </svg>
  )
}

/** Wajah tersenyum yang sama dengan avatar default CoverScreen Nikahflix */
export function SmileFace({ size }: { size: number }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden>
      <circle cx="30" cy="38" r="6" fill="#fff" />
      <circle cx="70" cy="38" r="6" fill="#fff" />
      <path d="M22 60 Q50 85 78 60" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" />
    </svg>
  )
}

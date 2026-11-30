import { interpolate, spring } from 'remotion'
import type { CSSProperties } from 'react'

/** Muncul dari bawah dengan spring halus, dimulai pada frame `delay`. */
export function fadeUp(frame: number, fps: number, delay = 0, distance = 50): CSSProperties {
  const p = spring({ frame: frame - delay, fps, config: { damping: 200 } })
  return { opacity: p, transform: `translateY(${(1 - p) * distance}px)` }
}

/** Progres 0..1 linear antara dua frame (di-clamp). */
export function progress(frame: number, from: number, to: number) {
  return interpolate(frame, [from, to], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
}

/** Efek mengetik: potong teks sesuai progres frame. */
export function typed(text: string, frame: number, start: number, charsPerFrame = 0.6) {
  const n = Math.max(0, Math.floor((frame - start) * charsPerFrame))
  return text.slice(0, n)
}

'use client'
import { useEffect, useRef } from 'react'
import type { FilterSlug } from '@/lib/story-filters'
import { sansFont, scriptFont, serifFont } from './fonts'
import { drawFrame, FRAME_H, FRAME_W, type FrameFonts, type FrameText } from './frames'

export const frameFonts: FrameFonts = {
  script: scriptFont.style.fontFamily,
  serif: serifFont.style.fontFamily,
  sans: sansFont.style.fontFamily,
}

/** Canvas tidak menunggu webfont, jadi hurufnya dimuat dulu */
export const loadFrameFonts = () =>
  Promise.all(Object.values(frameFonts).map((family) => document.fonts.load(`40px ${family}`))).catch(() => [])

export const SAMPLE_TEXT: FrameText = { names: 'Raka & Ayu', date: '14 Februari 2027' }

/** Bingkai transparan; foto atau kamera ditaruh di belakangnya */
export function FrameCanvas({ slug, text = SAMPLE_TEXT, scale = 0.5 }: { slug: FilterSlug; text?: FrameText; scale?: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const { names, date, heading } = text

  useEffect(() => {
    let stale = false
    const draw = () => { if (!stale && ref.current) drawFrame(ref.current, slug, { names, date, heading }, frameFonts) }
    draw()
    void loadFrameFonts().then(draw)
    return () => { stale = true }
  }, [slug, names, date, heading])

  return <canvas ref={ref} width={FRAME_W * scale} height={FRAME_H * scale} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" />
}

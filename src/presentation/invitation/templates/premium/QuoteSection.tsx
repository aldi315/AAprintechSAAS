'use client'
/**
 * Premium QuoteSection — ayat/kutipan di dalam bingkai garis putih di atas
 * foto berlapis warna aksen, diapit pita aksen atas-bawah.
 */
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'
import { fadeUp } from '@/presentation/invitation/components/animations/presets'
import { FadeInView } from '@/presentation/invitation/components/animations/FadeInView'
import { resolveStyle } from './shared'

export function QuoteSection({ props }: SectionComponentProps) {
  const s = resolveStyle(props)
  const { c, font } = s
  const quote = (props.quote as string) || ''
  const source = (props.source as string) || ''
  const imageUrl = (props.imageUrl as string) || ''

  if (!quote) return null

  return (
    <section className="relative w-full" style={{ fontFamily: font.body }}>
      <div className="h-3" style={{ backgroundColor: c.primary }} />
      <div className="relative px-6 py-16 overflow-hidden">
        {imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl} alt="" className="absolute inset-0 w-full h-full object-cover" />
        )}
        <div className="absolute inset-0" style={{ background: `linear-gradient(to bottom, ${c.overlay}D9, ${c.dark}E6)` }} />
        <FadeInView variants={fadeUp} className="relative max-w-md mx-auto">
          <div className="border-2 border-white/80 px-6 py-10 text-center text-white" style={{ borderRadius: s.preset.radius }}>
            <p className="text-[15px] leading-[1.9]">&ldquo; {quote} &rdquo;</p>
            {source && <p className="mt-6 text-2xl" style={{ fontFamily: font.eyebrow }}>- {source} -</p>}
          </div>
        </FadeInView>
      </div>
      <div className="h-3" style={{ backgroundColor: c.primary }} />
    </section>
  )
}

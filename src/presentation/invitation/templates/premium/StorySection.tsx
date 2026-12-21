'use client'
/**
 * Premium StorySection — "Wedding Story": linimasa kisah cinta dengan foto,
 * judul, waktu dan cerita singkat tiap babak.
 */
import { motion } from 'framer-motion'
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'
import { staggerContainer, fadeUp } from '@/presentation/invitation/components/animations/presets'
import { FadeInView } from '@/presentation/invitation/components/animations/FadeInView'
import { resolveStyle, SectionTitle, PSection, isDark } from './shared'

interface Episode {
  title: string
  date: string
  description: string
  imageUrl?: string
}

export function StorySection({ props }: SectionComponentProps) {
  const s = resolveStyle(props)
  const { c, font, preset } = s
  const titleTop = (props.titleTop as string) ?? 'Our Love'
  const title = (props.title as string) || 'Wedding Story'
  const episodes = ((props.episodes as Episode[]) || []).filter((e) => e.title || e.description)

  if (episodes.length === 0) return null
  const cardBg = isDark(c.bg) ? 'rgba(255,255,255,0.06)' : '#FFFFFF'

  return (
    <PSection s={s} dataPm="story">
      <FadeInView variants={staggerContainer} className="max-w-md mx-auto">
        <motion.div variants={fadeUp}>
          <SectionTitle s={s} top={titleTop} bottom={title} />
        </motion.div>
        <ol className="relative border-l-2 ml-3 space-y-10" style={{ borderColor: `${c.primary}66` }}>
          {episodes.map((ep, i) => (
            <motion.li key={i} variants={fadeUp} className="relative pl-7">
              <span className="absolute -left-[9px] top-1 w-4 h-4 rounded-full border-2" style={{ backgroundColor: c.bg, borderColor: c.primary }} />
              <div className="overflow-hidden shadow-[0_12px_30px_-16px_rgba(0,0,0,0.35)]" style={{ backgroundColor: cardBg, borderRadius: preset.radius }}>
                {ep.imageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={ep.imageUrl} alt={ep.title} className="w-full aspect-[16/10] object-cover" />
                )}
                <div className="p-5">
                  <p className="text-xs uppercase tracking-[0.2em] mb-1" style={{ color: c.primary }}>{ep.date}</p>
                  <h3 className="text-2xl mb-2" style={{ fontFamily: font.title, color: c.heading, fontWeight: preset.titleWeight }}>{ep.title}</h3>
                  <p className="text-sm leading-relaxed">{ep.description}</p>
                </div>
              </div>
            </motion.li>
          ))}
        </ol>
      </FadeInView>
    </PSection>
  )
}

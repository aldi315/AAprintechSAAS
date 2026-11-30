'use client'
/**
 * Kencana Jawi StorySection — kisah cinta sebagai linimasa vertikal emas.
 * Memakai key prop `episodes` (title, date, description, imageUrl) agar
 * editor template bisa memakai field editor episode yang sudah ada.
 */
import { motion } from 'framer-motion'
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'
import { FadeInView } from '@/presentation/invitation/components/animations/FadeInView'
import { staggerContainer, fadeUp } from '@/presentation/invitation/components/animations/presets'
import { getColors, KencanaSection, SectionHeading, KJ_SURFACE, KJ_MUTED } from './shared'

interface StoryItem {
  title?: string
  date?: string
  description?: string
  imageUrl?: string
}

export function StorySection({ props }: SectionComponentProps) {
  const { themeColor, bgColor, textColor } = getColors(props)
  const title = (props.title as string) || 'Kisah Kasih'
  const stories = ((props.episodes as StoryItem[]) || []).filter((s) => s.title || s.description)

  if (stories.length === 0) return null

  return (
    <KencanaSection bgColor={bgColor} textColor={textColor} themeColor={themeColor}>
      <FadeInView variants={staggerContainer} className="max-w-xl mx-auto">
        <SectionHeading eyebrow="Our Love Story" title={title} color={themeColor} />

        <ol className="relative">
          <span className="absolute left-4 top-2 bottom-2 w-px" style={{ background: `linear-gradient(${themeColor}, ${themeColor}33)` }} aria-hidden />
          {stories.map((story, idx) => (
            <motion.li key={idx} variants={fadeUp} className="relative pl-12 pb-10 last:pb-0">
              <span
                className="absolute left-4 top-2 -translate-x-1/2 w-3.5 h-3.5 rotate-45 border"
                style={{ borderColor: themeColor, backgroundColor: bgColor, boxShadow: `0 0 0 4px ${bgColor}` }}
                aria-hidden
              />
              {story.date && (
                <p className="text-[11px] uppercase tracking-[0.3em] mb-1" style={{ color: themeColor }}>{story.date}</p>
              )}
              {story.title && <h3 className="text-2xl font-semibold mb-3">{story.title}</h3>}
              <div className="rounded-2xl overflow-hidden border" style={{ borderColor: `${themeColor}40`, backgroundColor: KJ_SURFACE }}>
                {story.imageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={story.imageUrl} alt={story.title ?? `Kisah ${idx + 1}`} className="w-full aspect-[16/9] object-cover" loading="lazy" />
                )}
                {story.description && (
                  <p className="p-5 text-base leading-relaxed" style={{ color: KJ_MUTED }}>{story.description}</p>
                )}
              </div>
            </motion.li>
          ))}
        </ol>
      </FadeInView>
    </KencanaSection>
  )
}

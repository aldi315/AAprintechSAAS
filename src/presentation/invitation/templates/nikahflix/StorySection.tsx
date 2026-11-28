'use client'
/**
 * Nikahflix StorySection — "Our Love": daftar episode kisah cinta
 * (thumbnail + judul episode + deskripsi), seperti daftar episode serial.
 */
import { motion } from 'framer-motion'
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'
import { staggerContainer, fadeUp } from '@/presentation/invitation/components/animations/presets'
import { FadeInView } from '@/presentation/invitation/components/animations/FadeInView'
import { getColors, NF_MUTED, NF_SURFACE } from './shared'

export interface StoryEpisode {
  title: string
  date?: string
  description: string
  imageUrl?: string
}

export function StorySection({ props }: SectionComponentProps) {
  const { themeColor, bgColor, textColor } = getColors(props)
  const title = (props.title as string) || 'Our Love'
  const episodes = (props.episodes as StoryEpisode[]) || []

  if (episodes.length === 0) return null

  return (
    <div className="w-full py-12 px-6" style={{ backgroundColor: bgColor, color: textColor }}>
      <FadeInView variants={staggerContainer} className="max-w-xl mx-auto">
        <motion.h2 variants={fadeUp} className="text-3xl font-bold uppercase mb-6">{title}</motion.h2>
        <div className="divide-y divide-white/10">
          {episodes.map((ep, idx) => (
            <motion.div key={idx} variants={fadeUp} className="py-5 first:pt-0">
              <div className="flex gap-4 items-center mb-3">
                <div className="relative w-32 sm:w-40 aspect-video shrink-0 rounded overflow-hidden" style={{ backgroundColor: NF_SURFACE }}>
                  {ep.imageUrl && <img src={ep.imageUrl} alt={ep.title} className="w-full h-full object-cover" />}
                  <span className="absolute inset-0 flex items-center justify-center">
                    <span className="w-9 h-9 rounded-full border-2 border-white/90 bg-black/40 flex items-center justify-center">
                      <svg viewBox="0 0 24 24" className="w-4 h-4 ml-0.5" fill="#fff" aria-hidden><path d="M8 5v14l11-7z" /></svg>
                    </span>
                  </span>
                  <span className="absolute bottom-0 left-0 h-1 w-1/2" style={{ backgroundColor: themeColor }} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold" style={{ color: NF_MUTED }}>Episode {idx + 1}</p>
                  <h3 className="text-base sm:text-lg font-bold leading-snug">{ep.title}</h3>
                  {ep.date && <p className="text-xs mt-0.5" style={{ color: NF_MUTED }}>{ep.date}</p>}
                </div>
              </div>
              <p className="text-sm leading-relaxed" style={{ color: '#D2D2D2' }}>{ep.description}</p>
            </motion.div>
          ))}
        </div>
      </FadeInView>
    </div>
  )
}

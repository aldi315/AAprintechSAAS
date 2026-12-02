'use client'
/**
 * Spotiviw StorySection — "Our Love Story" sebagai tracklist album.
 * Tiap episode = satu lagu (nomor track, judul, tanggal). Ketuk untuk membuka "lirik"
 * (cerita lengkap); track yang terbuka ditandai ekualiser berwarna aksen.
 */
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'
import { FadeInView } from '@/presentation/invitation/components/animations/FadeInView'
import { staggerContainer, fadeUp } from '@/presentation/invitation/components/animations/presets'
import { getColors, Equalizer, SpotiviwSection, SectionTitle, SV_MUTED, SV_SURFACE } from './shared'

interface Episode {
  title: string
  date?: string
  description?: string
  imageUrl?: string
}

export function StorySection({ props }: SectionComponentProps) {
  const { themeColor, bgColor, textColor } = getColors(props)
  const title = (props.title as string) || 'Our Love Story'
  const episodes = ((props.episodes as Episode[]) || []).filter((e) => e?.title)
  const [open, setOpen] = useState<number | null>(0)

  if (!episodes.length) return null

  return (
    <SpotiviwSection bgColor={bgColor} textColor={textColor} anchor="story">
      <FadeInView variants={staggerContainer}>
        <SectionTitle>{title}</SectionTitle>
        <ol className="space-y-2">
          {episodes.map((ep, i) => {
            const isOpen = open === i
            return (
              <motion.li key={i} variants={fadeUp} className="overflow-hidden rounded-xl" style={{ backgroundColor: isOpen ? SV_SURFACE : 'transparent' }}>
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center gap-3 p-3 text-left"
                >
                  <span className="flex w-6 shrink-0 justify-center text-sm font-semibold tabular-nums" style={{ color: isOpen ? themeColor : SV_MUTED }}>
                    {isOpen ? <Equalizer color={themeColor} playing /> : i + 1}
                  </span>
                  {ep.imageUrl && (
                    <span className="size-12 shrink-0 rounded bg-white/10 bg-cover bg-center" style={{ backgroundImage: `url(${ep.imageUrl})` }} />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block text-[11px] font-semibold uppercase tracking-wider" style={{ color: SV_MUTED }}>Track {i + 1}</span>
                    <span className="block truncate text-base font-bold" style={{ color: isOpen ? themeColor : textColor }}>{ep.title}</span>
                    {ep.date && <span className="block truncate text-xs" style={{ color: SV_MUTED }}>{ep.date}</span>}
                  </span>
                  <span className="text-lg leading-none" style={{ color: SV_MUTED }} aria-hidden>{isOpen ? '−' : '+'}</span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && ep.description && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <p className="whitespace-pre-line px-4 pb-4 pl-12 text-sm leading-relaxed" style={{ color: SV_MUTED }}>{ep.description}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.li>
            )
          })}
        </ol>
      </FadeInView>
    </SpotiviwSection>
  )
}

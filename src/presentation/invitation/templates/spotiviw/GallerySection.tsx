'use client'
/**
 * Spotiviw GallerySection — "Our Love Mix": foto pertama tampil besar seperti sampul mix,
 * sisanya dalam grid persegi seperti deretan album. Ketuk foto untuk membuka lightbox
 * (geser kiri/kanan, tombol panah, Esc untuk menutup).
 */
import { useCallback, useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'
import { FadeInView } from '@/presentation/invitation/components/animations/FadeInView'
import { staggerContainer, fadeUp } from '@/presentation/invitation/components/animations/presets'
import { getColors, Icon, SpotiviwSection, SectionTitle, SV_MUTED } from './shared'

export function GallerySection({ data, props }: SectionComponentProps) {
  const { bgColor, textColor } = getColors(props)
  const title = (props.title as string) || 'Our Love Mix'
  const maxItems = Number(props.maxItems) || 9
  const custom = ((props.images as string[]) || []).filter(Boolean)
  const images = (custom.length ? custom : data.gallery.map((g) => g.url)).slice(0, maxItems)
  const [idx, setIdx] = useState<number | null>(null)

  const go = useCallback((d: number) => setIdx((i) => (i === null ? i : (i + d + images.length) % images.length)), [images.length])

  useEffect(() => {
    if (idx === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIdx(null)
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [idx, go])

  if (!images.length) return null
  const [first, ...rest] = images

  return (
    <SpotiviwSection bgColor={bgColor} textColor={textColor} anchor="gallery">
      <FadeInView variants={staggerContainer}>
        <SectionTitle action={<span className="text-xs font-semibold" style={{ color: SV_MUTED }}>{images.length} foto</span>}>{title}</SectionTitle>

        <motion.button variants={fadeUp} type="button" onClick={() => setIdx(0)} className="group relative block aspect-[4/5] w-full overflow-hidden rounded-xl">
          <span className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105" style={{ backgroundImage: `url(${first})` }} />
          <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4 text-left">
            <span className="text-xs font-semibold uppercase tracking-widest text-white/70">Mix</span>
            <span className="block text-xl font-extrabold text-white">{title}</span>
          </span>
        </motion.button>

        {rest.length > 0 && (
          <div className="mt-2 grid grid-cols-3 gap-2">
            {rest.map((url, i) => (
              <motion.button
                key={url + i}
                variants={fadeUp}
                type="button"
                onClick={() => setIdx(i + 1)}
                className="group relative aspect-square overflow-hidden rounded-lg"
                aria-label={`Buka foto ${i + 2}`}
              >
                <span className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110" style={{ backgroundImage: `url(${url})` }} />
              </motion.button>
            ))}
          </div>
        )}
      </FadeInView>

      <AnimatePresence>
        {idx !== null && (
          <motion.div
            className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/95"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIdx(null)}
            role="dialog"
            aria-modal="true"
            aria-label="Galeri foto"
          >
            <motion.img
              key={idx}
              src={images[idx]}
              alt={`Foto ${idx + 1}`}
              className="max-h-[85vh] max-w-[92vw] rounded-lg object-contain"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              onDragEnd={(_, info) => {
                if (info.offset.x < -60) go(1)
                else if (info.offset.x > 60) go(-1)
              }}
              onClick={(e) => e.stopPropagation()}
            />
            <button type="button" aria-label="Foto sebelumnya" onClick={(e) => { e.stopPropagation(); go(-1) }} className="absolute left-3 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white">
              <Icon.prev className="size-5" />
            </button>
            <button type="button" aria-label="Foto berikutnya" onClick={(e) => { e.stopPropagation(); go(1) }} className="absolute right-3 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white">
              <Icon.next className="size-5" />
            </button>
            <p className="absolute bottom-6 text-xs font-semibold tabular-nums text-white/70">{idx + 1} / {images.length}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </SpotiviwSection>
  )
}

'use client'
/**
 * Kencana Jawi GallerySection — galeri mozaik (foto pertama besar) dengan
 * lightbox yang bisa digeser kiri/kanan dan ditutup dengan Escape.
 */
import { useCallback, useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'
import { FadeInView } from '@/presentation/invitation/components/animations/FadeInView'
import { staggerContainer, fadeUp } from '@/presentation/invitation/components/animations/presets'
import { getColors, KencanaSection, SectionHeading } from './shared'

export function GallerySection({ data, props }: SectionComponentProps) {
  const { themeColor, bgColor, textColor } = getColors(props)
  const title = (props.title as string) || 'Galeri Kenangan'
  const maxItems = (props.maxItems as number) || 9
  const propImages = ((props.images as string[]) || []).filter(Boolean)
  const images = (propImages.length > 0 ? propImages : data.gallery.map((g) => g.url)).slice(0, maxItems)

  const [active, setActive] = useState<number | null>(null)

  const step = useCallback((delta: number) => {
    setActive((cur) => (cur === null ? cur : (cur + delta + images.length) % images.length))
  }, [images.length])

  useEffect(() => {
    if (active === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActive(null)
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [active, step])

  if (images.length === 0) return null

  return (
    <KencanaSection bgColor={bgColor} textColor={textColor} themeColor={themeColor}>
      <FadeInView variants={staggerContainer} className="max-w-3xl mx-auto">
        <SectionHeading eyebrow="Our Moments" title={title} color={themeColor} />

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
          {images.map((url, idx) => (
            <motion.button
              key={`${url}-${idx}`}
              variants={fadeUp}
              type="button"
              onClick={() => setActive(idx)}
              className={`relative overflow-hidden group ${idx === 0 ? 'col-span-2 row-span-2 rounded-t-[999px] rounded-b-xl' : 'aspect-square rounded-xl'}`}
              style={{ outline: `1px solid ${themeColor}40`, outlineOffset: 3 }}
              aria-label={`Buka foto ${idx + 1}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt={`Galeri ${idx + 1}`} loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
            </motion.button>
          ))}
        </div>
      </FadeInView>

      <AnimatePresence>
        {active !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/90 p-4"
            onClick={() => setActive(null)}
            role="dialog"
            aria-modal="true"
            aria-label="Pratinjau foto"
          >
            <motion.img
              key={active}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              src={images[active]}
              alt={`Galeri ${active + 1}`}
              className="max-h-[85vh] max-w-full rounded-lg object-contain"
              onClick={(e) => e.stopPropagation()}
            />
            {images.length > 1 && (
              <>
                <button type="button" aria-label="Foto sebelumnya" onClick={(e) => { e.stopPropagation(); step(-1) }} className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center bg-white/10 text-white text-xl">‹</button>
                <button type="button" aria-label="Foto berikutnya" onClick={(e) => { e.stopPropagation(); step(1) }} className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center bg-white/10 text-white text-xl">›</button>
              </>
            )}
            <button type="button" aria-label="Tutup" onClick={() => setActive(null)} className="absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center bg-white/10 text-white text-lg">✕</button>
            <p className="absolute bottom-4 left-1/2 -translate-x-1/2 text-xs tracking-widest" style={{ color: themeColor }}>{active + 1} / {images.length}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </KencanaSection>
  )
}

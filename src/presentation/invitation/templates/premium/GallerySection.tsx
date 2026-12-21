'use client'
/**
 * Premium GallerySection — kolase dua kolom bergaya masonry + lightbox sederhana.
 */
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'
import { staggerContainer, fadeUp } from '@/presentation/invitation/components/animations/presets'
import { FadeInView } from '@/presentation/invitation/components/animations/FadeInView'
import { resolveStyle, SectionTitle, PSection } from './shared'

/** Pola tinggi bergiliran agar kolase terasa seperti masonry */
const SPANS = ['row-span-2', 'row-span-1', 'row-span-1', 'col-span-2 row-span-2', 'row-span-1', 'row-span-2', 'row-span-1']

export function GallerySection({ data, props }: SectionComponentProps) {
  const s = resolveStyle(props)
  const titleTop = (props.titleTop as string) ?? 'Our Moment'
  const title = (props.title as string) || 'Wedding Gallery'
  const maxItems = (props.maxItems as number) || 9
  const custom = ((props.images as string[]) || []).filter(Boolean)
  const images = (custom.length ? custom : data.gallery.map((g) => g.url)).slice(0, maxItems)
  const [active, setActive] = useState<string | null>(null)

  if (images.length === 0) return null
  const r = Math.min(s.preset.radius, 12)

  return (
    <PSection s={s} tone="alt" dataPm="gallery" className="px-5">
      <FadeInView variants={staggerContainer} className="max-w-md mx-auto">
        <motion.div variants={fadeUp}>
          <SectionTitle s={s} top={titleTop} bottom={title} />
        </motion.div>
        <div className="grid grid-cols-2 auto-rows-[120px] gap-2.5 grid-flow-dense">
          {images.map((url, i) => (
            <motion.button
              key={`${url}-${i}`}
              variants={fadeUp}
              type="button"
              onClick={() => setActive(url)}
              className={`relative overflow-hidden ${SPANS[i % SPANS.length]}`}
              style={{ borderRadius: r }}
              aria-label={`Buka foto ${i + 1}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt="" className="w-full h-full object-cover transition-transform duration-700 hover:scale-105" loading="lazy" />
            </motion.button>
          ))}
        </div>
      </FadeInView>

      <AnimatePresence>
        {active && (
          <motion.div
            className="fixed inset-0 z-[10000] bg-black/85 flex items-center justify-center p-4"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setActive(null)}
          >
            <motion.img src={active} alt="" className="max-w-full max-h-full rounded-md" initial={{ scale: 0.92 }} animate={{ scale: 1 }} exit={{ scale: 0.92 }} />
            <button type="button" aria-label="Tutup" className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 text-white text-2xl">×</button>
          </motion.div>
        )}
      </AnimatePresence>
    </PSection>
  )
}

'use client'
/**
 * Nikahflix GallerySection — "Our Moments": baris poster yang bisa di-scroll
 * horizontal (layout 'row') atau grid 2 kolom (layout 'grid'). Klik membuka lightbox.
 */
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'
import { getColors } from './shared'

export function GallerySection({ data, props }: SectionComponentProps) {
  const { themeColor, bgColor, textColor } = getColors(props)
  const title = (props.title as string) || 'Our Moments'
  const layout = (props.layout as string) === 'grid' ? 'grid' : 'row'
  const maxItems = (props.maxItems as number) || 12
  const propImages = (props.images as string[]) || []
  const images = (propImages.length > 0 ? propImages : data.gallery.map((g) => g.url)).slice(0, maxItems)

  const [active, setActive] = useState<string | null>(null)

  if (images.length === 0) return null

  return (
    <div className="w-full py-12" style={{ backgroundColor: bgColor, color: textColor }}>
      <div className="max-w-xl mx-auto">
        <h2 className="flex items-center gap-2 text-2xl font-bold px-6 mb-5">
          {title}
          <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={themeColor} strokeWidth="2" aria-hidden>
            <path d="M6 3h12v18l-6-4-6 4z" strokeLinejoin="round" />
          </svg>
        </h2>

        {layout === 'row' ? (
          <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory px-6 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {images.map((url, idx) => (
              <motion.button
                key={`${url}-${idx}`}
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: Math.min(idx, 5) * 0.08 }}
                onClick={() => setActive(url)}
                className="relative shrink-0 w-40 sm:w-48 aspect-[2/3] rounded-md overflow-hidden snap-start group"
              >
                <img src={url} alt={`Moment ${idx + 1}`} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <span className="absolute bottom-2 left-2 text-4xl font-black leading-none text-transparent" style={{ WebkitTextStroke: `1.5px ${textColor}` }}>
                  {idx + 1}
                </span>
              </motion.button>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 px-6">
            {images.map((url, idx) => (
              <motion.button
                key={`${url}-${idx}`}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                onClick={() => setActive(url)}
                className={`rounded-lg overflow-hidden ${idx % 3 === 0 ? 'row-span-2 aspect-[3/5]' : 'aspect-square'}`}
              >
                <img src={url} alt={`Moment ${idx + 1}`} className="w-full h-full object-cover" />
              </motion.button>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {active && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActive(null)}
            className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-6 cursor-zoom-out"
          >
            <motion.img
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              src={active}
              alt="Preview"
              className="max-w-full max-h-full rounded-lg"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

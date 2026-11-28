'use client'
/**
 * Nikahflix CoupleSection — "#1 Couple Today" (featured) + kartu poster Bride & Groom.
 */
import { motion } from 'framer-motion'
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'
import { staggerContainer, fadeUp } from '@/presentation/invitation/components/animations/presets'
import { FadeInView } from '@/presentation/invitation/components/animations/FadeInView'
import { getColors, NF_MUTED, NF_SURFACE } from './shared'

function PersonCard({ name, parents, imageUrl, instagram, themeColor }: { name: string; parents: string; imageUrl: string; instagram: string; themeColor: string }) {
  return (
    <motion.div variants={fadeUp} className="flex flex-col">
      <div className="aspect-[3/4] rounded-lg overflow-hidden mb-3" style={{ backgroundColor: NF_SURFACE }}>
        {imageUrl && <img src={imageUrl} alt={name} className="w-full h-full object-cover transition-transform duration-500 hover:scale-105" />}
      </div>
      <p className="font-bold text-base leading-tight">{name}</p>
      {parents && <p className="text-[11px] mt-1 leading-snug whitespace-pre-line" style={{ color: NF_MUTED }}>{parents}</p>}
      {instagram && (
        <a
          href={`https://instagram.com/${instagram.replace(/^@/, '')}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 py-2 rounded text-center text-[10px] font-bold uppercase tracking-[0.15em] text-white"
          style={{ backgroundColor: themeColor }}
        >
          @ Instagram
        </a>
      )}
    </motion.div>
  )
}

export function CoupleSection({ data, props }: SectionComponentProps) {
  const { themeColor, bgColor, textColor } = getColors(props)
  const rankLabel = (props.rankLabel as string) || '#1'
  const featuredTitle = (props.featuredTitle as string) || 'Couple Today'
  const featuredImage = (props.featuredImage as string) || data.coverImage || data.gallery[0]?.url || ''
  const intro = (props.intro as string) || ''
  const title = (props.title as string) || 'Bride & Groom'
  const quote = (props.quote as string) || ''

  return (
    <div className="w-full py-12 px-6" style={{ backgroundColor: bgColor, color: textColor }}>
      <FadeInView variants={staggerContainer} className="max-w-xl mx-auto">
        {/* Featured */}
        <motion.div variants={fadeUp} className="flex items-center gap-4 mb-5">
          <span className="px-6 py-2 rounded text-lg font-bold text-white" style={{ backgroundColor: themeColor }}>{rankLabel}</span>
          <h2 className="text-2xl font-bold">{featuredTitle}</h2>
        </motion.div>
        {featuredImage && (
          <motion.div variants={fadeUp} className="aspect-video rounded-lg overflow-hidden mb-4">
            <img src={featuredImage} alt={featuredTitle} className="w-full h-full object-cover" />
          </motion.div>
        )}
        {intro && (
          <motion.p variants={fadeUp} className="text-sm leading-relaxed mb-12" style={{ color: '#D2D2D2' }}>
            {intro}
          </motion.p>
        )}

        {/* Bride & Groom */}
        <motion.h2 variants={fadeUp} className="text-3xl font-bold uppercase mb-6">{title}</motion.h2>
        <div className="grid grid-cols-2 gap-4">
          <PersonCard
            name={(props.groomFullName as string) || data.groomName}
            parents={(props.groomParents as string) || ''}
            imageUrl={(props.groomImage as string) || ''}
            instagram={(props.groomInstagram as string) || ''}
            themeColor={themeColor}
          />
          <PersonCard
            name={(props.brideFullName as string) || data.brideName}
            parents={(props.brideParents as string) || ''}
            imageUrl={(props.brideImage as string) || ''}
            instagram={(props.brideInstagram as string) || ''}
            themeColor={themeColor}
          />
        </div>
        {quote && (
          <motion.p variants={fadeUp} className="text-sm leading-relaxed mt-8" style={{ color: '#D2D2D2' }}>
            {quote}
          </motion.p>
        )}
      </FadeInView>
    </div>
  )
}

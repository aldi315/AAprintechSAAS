'use client'
/**
 * Kencana Jawi CoupleSection — salam pembuka + profil kedua mempelai
 * dalam bingkai lengkung, nama orang tua dan tautan Instagram.
 */
import { motion } from 'framer-motion'
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'
import { staggerContainer, fadeUp } from '@/presentation/invitation/components/animations/presets'
import { FadeInView } from '@/presentation/invitation/components/animations/FadeInView'
import { getColors, KencanaSection, SectionHeading, Gunungan, KJ_SCRIPT, KJ_MUTED } from './shared'

interface PersonProps {
  fullName: string
  parents: string
  imageUrl: string
  instagram: string
  themeColor: string
  bgColor: string
}

function Person({ fullName, parents, imageUrl, instagram, themeColor, bgColor }: PersonProps) {
  const handle = instagram.replace(/^@/, '').trim()
  return (
    <motion.div variants={fadeUp} className="flex flex-col items-center text-center">
      <div className="relative w-48 sm:w-52 aspect-[3/4] mb-6">
        <div className="absolute -inset-2 rounded-t-full border" style={{ borderColor: `${themeColor}99` }} />
        <div className="relative w-full h-full rounded-t-full overflow-hidden" style={{ backgroundColor: `${themeColor}1F` }}>
          {imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={imageUrl} alt={fullName} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Gunungan color={themeColor} className="w-16 h-20 opacity-60" />
            </div>
          )}
          <div className="absolute inset-0" style={{ background: `linear-gradient(to top, ${bgColor}99, transparent 40%)` }} />
        </div>
      </div>
      <h3 className="text-4xl leading-tight mb-2" style={{ fontFamily: KJ_SCRIPT, color: themeColor }}>{fullName}</h3>
      <p className="text-sm leading-relaxed whitespace-pre-line" style={{ color: KJ_MUTED }}>{parents}</p>
      {handle && (
        <a
          href={`https://instagram.com/${handle}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-xs tracking-wider"
          style={{ borderColor: `${themeColor}80`, color: themeColor }}
        >
          <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <rect x="3" y="3" width="18" height="18" rx="5" />
            <circle cx="12" cy="12" r="4" />
            <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
          </svg>
          @{handle}
        </a>
      )}
    </motion.div>
  )
}

export function CoupleSection({ data, props }: SectionComponentProps) {
  const { themeColor, bgColor, textColor } = getColors(props)
  const salam = (props.salam as string) || ''
  const intro = (props.intro as string) || ''
  const title = (props.title as string) || 'Mempelai'

  return (
    <KencanaSection bgColor={bgColor} textColor={textColor} themeColor={themeColor}>
      <FadeInView variants={staggerContainer} className="max-w-3xl mx-auto">
        <SectionHeading eyebrow="Sang Mempelai" title={title} color={themeColor} />

        {(salam || intro) && (
          <motion.div variants={fadeUp} className="max-w-lg mx-auto text-center mb-14">
            {salam && <p className="text-lg italic mb-3" style={{ color: themeColor }}>{salam}</p>}
            {intro && <p className="text-base leading-relaxed">{intro}</p>}
          </motion.div>
        )}

        <div className="grid gap-12 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
          <Person
            fullName={(props.groomFullName as string) || data.groomName}
            parents={(props.groomParents as string) || ''}
            imageUrl={(props.groomImage as string) || ''}
            instagram={(props.groomInstagram as string) || ''}
            themeColor={themeColor}
            bgColor={bgColor}
          />
          <motion.p variants={fadeUp} className="text-6xl text-center" style={{ fontFamily: KJ_SCRIPT, color: themeColor }}>&amp;</motion.p>
          <Person
            fullName={(props.brideFullName as string) || data.brideName}
            parents={(props.brideParents as string) || ''}
            imageUrl={(props.brideImage as string) || ''}
            instagram={(props.brideInstagram as string) || ''}
            themeColor={themeColor}
            bgColor={bgColor}
          />
        </div>
      </FadeInView>
    </KencanaSection>
  )
}

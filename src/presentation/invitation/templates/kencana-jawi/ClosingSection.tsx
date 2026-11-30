'use client'
/**
 * Kencana Jawi ClosingSection — ucapan terima kasih, salam penutup,
 * nama mempelai & hashtag di atas foto berlapis gradasi.
 */
import { motion } from 'framer-motion'
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'
import { staggerContainer, fadeUp } from '@/presentation/invitation/components/animations/presets'
import { FadeInView } from '@/presentation/invitation/components/animations/FadeInView'
import { getColors, nickname, kawungPattern, Gunungan, Divider, KJ_SERIF, KJ_SCRIPT, KJ_MUTED } from './shared'

export function ClosingSection({ data, props }: SectionComponentProps) {
  const { themeColor, bgColor, textColor } = getColors(props)
  const heading = (props.heading as string) || 'Matur Nuwun'
  const message = (props.message as string) || ''
  const salam = (props.salam as string) || ''
  const signature = (props.signature as string) || 'Kami yang berbahagia'
  const names = (props.names as string) || `${nickname(data.groomName)} & ${nickname(data.brideName)}`
  const hashtag = ((props.hashtag as string) || '').replace(/^#/, '')
  const imageUrl = (props.imageUrl as string) || ''

  return (
    <div
      className="relative w-full min-h-[90vh] flex items-center justify-center px-6 py-24 overflow-hidden text-center"
      style={{ backgroundColor: bgColor, color: textColor, fontFamily: KJ_SERIF, backgroundImage: kawungPattern(themeColor) }}
    >
      {imageUrl && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imageUrl} alt="" className="absolute inset-0 w-full h-full object-cover opacity-30" loading="lazy" />
          <div className="absolute inset-0" style={{ background: `linear-gradient(to bottom, ${bgColor} 0%, ${bgColor}99 35%, ${bgColor}99 65%, ${bgColor} 100%)` }} />
        </>
      )}

      <FadeInView variants={staggerContainer} className="relative z-10 max-w-lg mx-auto">
        <motion.div variants={fadeUp} className="flex justify-center mb-6">
          <Gunungan color={themeColor} className="w-14 h-20" />
        </motion.div>
        <motion.h2 variants={fadeUp} className="text-5xl sm:text-6xl mb-4" style={{ fontFamily: KJ_SCRIPT, color: themeColor }}>{heading}</motion.h2>
        {message && <motion.p variants={fadeUp} className="text-base sm:text-lg leading-relaxed mb-4">{message}</motion.p>}
        {salam && <motion.p variants={fadeUp} className="italic mb-2" style={{ color: KJ_MUTED }}>{salam}</motion.p>}
        <motion.div variants={fadeUp}><Divider color={themeColor} className="my-8" /></motion.div>
        <motion.p variants={fadeUp} className="text-sm uppercase tracking-[0.3em] mb-3" style={{ color: KJ_MUTED }}>{signature}</motion.p>
        <motion.p variants={fadeUp} className="text-5xl sm:text-6xl" style={{ fontFamily: KJ_SCRIPT, color: themeColor }}>{names}</motion.p>
        {hashtag && (
          <motion.p variants={fadeUp} className="mt-6 text-sm tracking-[0.2em]" style={{ color: themeColor }}>#{hashtag}</motion.p>
        )}
      </FadeInView>
    </div>
  )
}

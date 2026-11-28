'use client'
/**
 * Nikahflix ClosingSection — penutup ala end credits: pesan, "Kami yang berbahagia", nama & logo.
 */
import { motion } from 'framer-motion'
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'
import { staggerContainer, fadeUp } from '@/presentation/invitation/components/animations/presets'
import { FadeInView } from '@/presentation/invitation/components/animations/FadeInView'
import { getColors, nickname, NikahflixLogo, NF_MUTED } from './shared'

export function ClosingSection({ data, props }: SectionComponentProps) {
  const { themeColor, bgColor, textColor } = getColors(props)
  const message = (props.message as string) || 'Merupakan suatu kebahagiaan dan kehormatan bagi kami, apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu kepada kami.'
  const signature = (props.signature as string) || 'Kami yang berbahagia'
  const names = (props.names as string) || `${nickname(data.groomName)} & ${nickname(data.brideName)}`
  const imageUrl = (props.imageUrl as string) || ''
  const logoText = (props.logoText as string) || 'NIKAHFLIX'
  const hashtag = (props.hashtag as string) || ''

  return (
    <div className="relative w-full py-20 px-6 text-center overflow-hidden" style={{ backgroundColor: bgColor, color: textColor }}>
      {imageUrl && (
        <>
          <div className="absolute inset-0 bg-cover bg-center opacity-40" style={{ backgroundImage: `url(${imageUrl})` }} />
          <div className="absolute inset-0" style={{ background: `linear-gradient(to bottom, ${bgColor}, transparent 40%, ${bgColor})` }} />
        </>
      )}
      <FadeInView variants={staggerContainer} className="relative max-w-md mx-auto">
        <motion.p variants={fadeUp} className="text-sm leading-relaxed mb-8" style={{ color: '#D2D2D2' }}>{message}</motion.p>
        <motion.p variants={fadeUp} className="text-xs uppercase tracking-[0.3em] mb-2" style={{ color: NF_MUTED }}>{signature}</motion.p>
        <motion.p variants={fadeUp} className="text-4xl font-bold mb-6">{names}</motion.p>
        {hashtag && <motion.p variants={fadeUp} className="text-sm font-semibold mb-6" style={{ color: themeColor }}>#{hashtag.replace(/^#/, '')}</motion.p>}
        <motion.div variants={fadeUp}>
          <NikahflixLogo text={logoText} color={themeColor} className="text-3xl" />
        </motion.div>
      </FadeInView>
    </div>
  )
}

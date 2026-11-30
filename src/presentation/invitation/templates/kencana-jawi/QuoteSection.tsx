'use client'
/**
 * Kencana Jawi QuoteSection — ayat / kutipan dalam bingkai bersudut ornamen.
 */
import { motion } from 'framer-motion'
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'
import { staggerContainer, fadeUp } from '@/presentation/invitation/components/animations/presets'
import { FadeInView } from '@/presentation/invitation/components/animations/FadeInView'
import { getColors, KencanaSection, CornerOrnament, Gunungan } from './shared'

export function QuoteSection({ props }: SectionComponentProps) {
  const { themeColor, bgColor, textColor } = getColors(props)
  const quote = (props.quote as string) || ''
  const source = (props.source as string) || ''

  if (!quote) return null

  return (
    <KencanaSection bgColor={bgColor} textColor={textColor} themeColor={themeColor}>
      <FadeInView variants={staggerContainer} className="relative max-w-lg mx-auto px-8 py-12 text-center">
        <CornerOrnament color={themeColor} className="absolute top-0 left-0 w-12 h-12" />
        <CornerOrnament color={themeColor} className="absolute top-0 right-0 w-12 h-12 rotate-90" />
        <CornerOrnament color={themeColor} className="absolute bottom-0 right-0 w-12 h-12 rotate-180" />
        <CornerOrnament color={themeColor} className="absolute bottom-0 left-0 w-12 h-12 -rotate-90" />

        <motion.div variants={fadeUp} className="flex justify-center mb-6">
          <Gunungan color={themeColor} className="w-10 h-14" />
        </motion.div>
        <motion.p variants={fadeUp} className="text-lg sm:text-xl leading-relaxed italic">
          &ldquo;{quote}&rdquo;
        </motion.p>
        {source && (
          <motion.p variants={fadeUp} className="mt-5 text-xs uppercase tracking-[0.3em]" style={{ color: themeColor }}>
            {source}
          </motion.p>
        )}
      </FadeInView>
    </KencanaSection>
  )
}

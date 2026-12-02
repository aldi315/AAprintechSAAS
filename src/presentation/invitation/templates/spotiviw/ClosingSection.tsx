'use client'
/**
 * Spotiviw ClosingSection — tombol live streaming (opsional), pesan penutup di atas
 * foto bergradasi, tanda tangan mempelai, "turut mengundang", dan kredit.
 */
import { motion } from 'framer-motion'
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'
import { FadeInView } from '@/presentation/invitation/components/animations/FadeInView'
import { staggerContainer, fadeUp } from '@/presentation/invitation/components/animations/presets'
import { getColors, nickname, Icon, SpotiviwMark, SpotiviwSection, SV_MUTED, SV_SURFACE } from './shared'

export function ClosingSection({ data, props }: SectionComponentProps) {
  const { themeColor, bgColor, textColor } = getColors(props)
  const streamingUrl = (props.streamingUrl as string) || ''
  const streamingTitle = (props.streamingTitle as string) || 'Live Streaming'
  const message =
    (props.message as string) ||
    'Merupakan suatu kebahagiaan dan kehormatan bagi kami, apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu kepada kami.'
  const tagline = (props.tagline as string) || 'Hope to see you soon, stay safe and healthy!'
  const signature = (props.signature as string) || 'Kami yang berbahagia'
  const names = (props.names as string) || `${nickname(data.brideName)} & ${nickname(data.groomName)}`
  const coInviters = (props.coInviters as string) || ''
  const credit = (props.credit as string) || ''
  const image = (props.imageUrl as string) || data.gallery[data.gallery.length - 1]?.url || data.coverImage || ''

  return (
    <SpotiviwSection bgColor={bgColor} textColor={textColor} anchor="closing">
      <FadeInView variants={staggerContainer} className="space-y-6">
        {streamingUrl && (
          <motion.div variants={fadeUp} className="rounded-2xl p-5" style={{ backgroundColor: SV_SURFACE }}>
            <p className="flex items-center gap-2 text-lg font-extrabold">
              <span className="relative flex size-2.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-red-500 opacity-75" />
                <span className="relative inline-flex size-2.5 rounded-full bg-red-500" />
              </span>
              {streamingTitle}
            </p>
            <p className="mt-1 text-sm" style={{ color: SV_MUTED }}>Tidak bisa hadir? Saksikan momen bahagia kami secara langsung.</p>
            <a
              href={streamingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 flex h-11 items-center justify-center gap-2 rounded-full text-xs font-extrabold uppercase tracking-[0.16em]"
              style={{ backgroundColor: themeColor, color: '#0E0E0E' }}
            >
              <Icon.live className="size-4" />
              Tonton streaming
            </a>
          </motion.div>
        )}

        <motion.div variants={fadeUp} className="relative overflow-hidden rounded-2xl">
          {image && <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${image})` }} />}
          <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, ${bgColor}33 0%, ${bgColor}E6 70%, ${bgColor} 100%)` }} />
          <div className="relative px-6 pb-8 pt-40 text-center">
            <p className="text-sm leading-relaxed text-white/85">{message}</p>
            <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: SV_MUTED }}>{signature}</p>
            <p className="mt-1 text-3xl font-extrabold tracking-tight">{names}</p>
          </div>
        </motion.div>

        <motion.p variants={fadeUp} className="text-center text-sm font-semibold" style={{ color: themeColor }}>{tagline}</motion.p>

        {coInviters && (
          <motion.div variants={fadeUp} className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: SV_MUTED }}>Turut mengundang</p>
            <p className="mt-2 whitespace-pre-line text-sm">{coInviters}</p>
          </motion.div>
        )}

        <motion.div variants={fadeUp} className="flex flex-col items-center gap-2 pt-4">
          <SpotiviwMark color={themeColor} className="size-8 opacity-80" />
          <p className="text-[11px]" style={{ color: SV_MUTED }}>The Wedding of {nickname(data.brideName)} &amp; {nickname(data.groomName)}</p>
          {credit && <p className="text-[11px]" style={{ color: SV_MUTED }}>{credit}</p>}
        </motion.div>
      </FadeInView>
    </SpotiviwSection>
  )
}

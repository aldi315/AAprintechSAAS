'use client'
/**
 * Kencana Jawi HeroSection — foto dalam bingkai lengkung (gapura),
 * nama mempelai dalam aksara script emas dan tanggal hari bahagia.
 */
import { motion } from 'framer-motion'
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'
import { getColors, nickname, formatDate, kawungPattern, Gunungan, Divider, KJ_SERIF, KJ_SCRIPT, KJ_MUTED } from './shared'

export function HeroSection({ data, props }: SectionComponentProps) {
  const { themeColor, bgColor, textColor } = getColors(props)
  const label = (props.label as string) || 'Pawiwahan'
  const subtitle = (props.subtitle as string) || 'The Wedding of'
  const title = (props.title as string) || `${nickname(data.groomName)} & ${nickname(data.brideName)}`
  const imageUrl = (props.imageUrl as string) || data.coverImage || data.gallery[0]?.url
  const targetISO = (props.targetDate as string) || data.events[0]?.startTime || null

  return (
    <div
      className="relative w-full min-h-screen flex flex-col items-center justify-center px-6 py-20 overflow-hidden text-center"
      style={{ backgroundColor: bgColor, color: textColor, fontFamily: KJ_SERIF, backgroundImage: kawungPattern(themeColor) }}
    >
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="text-[11px] uppercase tracking-[0.45em] mb-6"
        style={{ color: themeColor }}
      >
        {label}
      </motion.p>

      {/* Bingkai gapura */}
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-60 sm:w-72 aspect-[3/4] mb-10"
      >
        <div className="absolute -inset-3 rounded-t-full border" style={{ borderColor: `${themeColor}80` }} />
        <div className="absolute -inset-1.5 rounded-t-full border" style={{ borderColor: themeColor }} />
        <div className="relative w-full h-full rounded-t-full overflow-hidden" style={{ backgroundColor: `${themeColor}22` }}>
          {imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={imageUrl} alt={title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Gunungan color={themeColor} className="w-24 h-32 opacity-70" />
            </div>
          )}
          <div className="absolute inset-0" style={{ background: `linear-gradient(to top, ${bgColor}AA, transparent 45%)` }} />
        </div>
        <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 px-2 pt-1" style={{ backgroundColor: bgColor }}>
          <Gunungan color={themeColor} className="w-10 h-14" />
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.2, duration: 1 }}
      >
        <p className="text-sm italic mb-2" style={{ color: KJ_MUTED }}>{subtitle}</p>
        <h1 className="text-5xl sm:text-7xl leading-tight" style={{ fontFamily: KJ_SCRIPT, color: themeColor }}>{title}</h1>
        <Divider color={themeColor} className="my-6" />
        {targetISO && (
          <p className="text-base sm:text-lg tracking-[0.2em] uppercase">
            {formatDate(targetISO, data.timezone)}
          </p>
        )}
      </motion.div>

      {/* Indikator gulir */}
      <motion.div
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-6 left-1/2 -translate-x-1/2"
        aria-hidden
      >
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke={themeColor} strokeWidth="1.5">
          <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </motion.div>
    </div>
  )
}

'use client'
/**
 * Nikahflix HeroSection — banner besar ala halaman judul film:
 * backdrop foto, logo, judul, badge "Coming Soon", countdown,
 * baris metadata (match / tahun / durasi) dan kutipan.
 */
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'
import { getColors, nickname, formatDateLong, NikahflixLogo, NF_MUTED } from './shared'

interface TimeLeft { days: number; hours: number; minutes: number; seconds: number }

function calcTimeLeft(targetISO: string): TimeLeft {
  const diff = Math.max(0, new Date(targetISO).getTime() - Date.now())
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  }
}

export function HeroSection({ data, props }: SectionComponentProps) {
  const { themeColor, bgColor, textColor } = getColors(props)
  const logoText = (props.logoText as string) || 'NIKAHFLIX'
  const title = (props.title as string) || `${nickname(data.groomName)} & ${nickname(data.brideName)}: Menuju Hari H`
  const imageUrl = (props.imageUrl as string) || data.coverImage || data.gallery[0]?.url
  const badgeText = (props.badgeText as string) || 'Coming Soon'
  const matchText = (props.matchText as string) || '100% match'
  const ageRating = (props.ageRating as string) || 'SU'
  const duration = (props.duration as string) || '1h 26m'
  const quote = (props.quote as string) || ''
  const showCountdown = (props.showCountdown as boolean) ?? true

  const targetISO = (props.targetDate as string) || data.events[0]?.startTime || null
  const year = targetISO ? new Date(targetISO).toLocaleDateString('en-GB', { year: 'numeric', timeZone: data.timezone }) : new Date().getFullYear()

  const [time, setTime] = useState<TimeLeft | null>(null)
  useEffect(() => {
    if (!targetISO) return
    setTime(calcTimeLeft(targetISO))
    const id = setInterval(() => setTime(calcTimeLeft(targetISO)), 1000)
    return () => clearInterval(id)
  }, [targetISO])

  return (
    <div className="w-full" style={{ backgroundColor: bgColor, color: textColor }}>
      {/* Banner */}
      <div className="relative w-full min-h-[88vh] flex items-end overflow-hidden">
        {imageUrl && (
          <motion.div
            initial={{ scale: 1.12 }}
            animate={{ scale: 1 }}
            transition={{ duration: 8, ease: 'easeOut' }}
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${imageUrl})` }}
          />
        )}
        <div className="absolute inset-0" style={{ background: `linear-gradient(to top, ${bgColor} 4%, ${bgColor}B3 30%, transparent 65%)` }} />
        <div className="absolute inset-0" style={{ background: `linear-gradient(to right, ${bgColor}99, transparent 60%)` }} />

        <div className="relative z-10 w-full max-w-xl mx-auto px-6 pb-10">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
            <NikahflixLogo text={logoText} color={themeColor} className="text-5xl sm:text-6xl mb-2" />
            <h1 className="text-3xl sm:text-4xl font-bold leading-tight mb-5 drop-shadow-lg">{title}</h1>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="flex items-center gap-4 mb-6"
          >
            <span className="px-5 py-2 rounded text-[11px] font-bold uppercase tracking-[0.15em]" style={{ backgroundColor: themeColor, color: '#fff' }}>
              {badgeText}
            </span>
            {targetISO && <span className="text-sm sm:text-base font-medium">{formatDateLong(targetISO, data.timezone)}</span>}
          </motion.div>

          {showCountdown && time && (
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4 }}
              className="flex gap-6"
            >
              {([
                [time.days, 'Days'],
                [time.hours, 'Hours'],
                [time.minutes, 'Minutes'],
                [time.seconds, 'Seconds'],
              ] as const).map(([value, label]) => (
                <div key={label} className="text-center">
                  <p className="text-3xl font-bold tabular-nums leading-none">{String(value).padStart(2, '0')}</p>
                  <p className="text-[11px] mt-1 opacity-80">{label}</p>
                </div>
              ))}
            </motion.div>
          )}
        </div>
      </div>

      {/* Title detail */}
      <div className="max-w-xl mx-auto px-6 pt-4 pb-12">
        <div className="flex flex-wrap items-center gap-3 text-sm mb-5">
          <span className="font-bold text-[#46D369]">{matchText}</span>
          <span className="px-1.5 py-0.5 text-[11px] font-semibold rounded-sm" style={{ backgroundColor: '#333' }}>{ageRating}</span>
          <span style={{ color: NF_MUTED }}>{year}</span>
          <span style={{ color: NF_MUTED }}>{duration}</span>
          <span className="px-1.5 text-[10px] font-semibold border rounded-sm" style={{ borderColor: NF_MUTED, color: NF_MUTED }}>HD</span>
        </div>

        {targetISO && (
          <div className="w-full py-3 rounded text-center text-xs font-bold uppercase tracking-[0.15em] mb-6" style={{ backgroundColor: themeColor, color: '#fff' }}>
            ▶&nbsp;&nbsp;{badgeText} on {formatDateLong(targetISO, data.timezone, 'en-GB')}
          </div>
        )}

        {quote && (
          <p className="text-sm leading-relaxed italic" style={{ color: '#D2D2D2' }}>
            {quote}
          </p>
        )}
      </div>
    </div>
  )
}

'use client'
/**
 * Kencana Jawi EventSection — hitung mundur menuju hari H, kartu acara
 * (akad & resepsi) dengan peta tersemat, tombol Google Maps dan simpan ke kalender.
 */
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'
import type { WeddingEventDTO } from '@/core/entities/invitation-render.entity'
import { staggerContainer, fadeUp } from '@/presentation/invitation/components/animations/presets'
import { FadeInView } from '@/presentation/invitation/components/animations/FadeInView'
import { getColors, formatDate, formatTime, tzLabel, KencanaSection, SectionHeading, Divider, KJ_SURFACE, KJ_MUTED } from './shared'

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

function Countdown({ targetISO, themeColor }: { targetISO: string; themeColor: string }) {
  const [time, setTime] = useState<TimeLeft | null>(null)
  // Dihitung hanya di client (setelah mount) agar tidak terjadi hydration mismatch
  useEffect(() => {
    const tick = () => setTime(calcTimeLeft(targetISO))
    const first = setTimeout(tick, 0)
    const id = setInterval(tick, 1000)
    return () => {
      clearTimeout(first)
      clearInterval(id)
    }
  }, [targetISO])

  const items: [number | null, string][] = [
    [time?.days ?? null, 'Hari'],
    [time?.hours ?? null, 'Jam'],
    [time?.minutes ?? null, 'Menit'],
    [time?.seconds ?? null, 'Detik'],
  ]

  return (
    <div className="grid grid-cols-4 gap-2 sm:gap-4 max-w-sm mx-auto">
      {items.map(([value, label]) => (
        <div
          key={label}
          className="rounded-t-full border pt-5 pb-3 text-center"
          style={{ borderColor: `${themeColor}80`, backgroundColor: `${themeColor}12` }}
        >
          <p className="text-3xl font-semibold tabular-nums leading-none" style={{ color: themeColor }}>
            {value === null ? '--' : String(value).padStart(2, '0')}
          </p>
          <p className="text-[11px] uppercase tracking-[0.2em] mt-2" style={{ color: KJ_MUTED }}>{label}</p>
        </div>
      ))}
    </div>
  )
}

function toCalendarStamp(iso: string) {
  return new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
}

function calendarUrl(event: WeddingEventDTO, title: string) {
  const end = event.endTime ?? new Date(new Date(event.startTime).getTime() + 2 * 60 * 60 * 1000).toISOString()
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${event.name} — ${title}`,
    dates: `${toCalendarStamp(event.startTime)}/${toCalendarStamp(end)}`,
    location: event.location ?? '',
  })
  return `https://calendar.google.com/calendar/render?${params.toString()}`
}

function EventCard({ event, timezone, coupleTitle, themeColor, showMap, showMapsButton, showDresscode }: {
  event: WeddingEventDTO
  timezone: string
  coupleTitle: string
  themeColor: string
  showMap: boolean
  showMapsButton: boolean
  showDresscode: boolean
}) {
  const tz = tzLabel(timezone)
  return (
    <motion.div
      variants={fadeUp}
      className="relative rounded-t-[10rem] rounded-b-2xl border px-6 pt-14 pb-8 text-center"
      style={{ borderColor: `${themeColor}66`, backgroundColor: KJ_SURFACE }}
    >
      <h3 className="text-3xl mb-1" style={{ color: themeColor }}>{event.name}</h3>
      <Divider color={themeColor} className="mb-5" />
      <p className="text-lg font-semibold">{formatDate(event.startTime, timezone)}</p>
      <p className="text-base mb-5" style={{ color: KJ_MUTED }}>
        Pukul {formatTime(event.startTime, timezone)}
        {event.endTime ? ` – ${formatTime(event.endTime, timezone)} ${tz}` : ` ${tz} – Selesai`}
      </p>

      {event.location && (
        <div className="mb-5">
          <p className="text-[11px] uppercase tracking-[0.3em] mb-1" style={{ color: themeColor }}>Bertempat di</p>
          <p className="text-base leading-relaxed">{event.location}</p>
        </div>
      )}
      {showDresscode && event.dresscode && (
        <p className="text-sm mb-5" style={{ color: KJ_MUTED }}>Dresscode: {event.dresscode}</p>
      )}
      {event.note && <p className="text-sm italic mb-5" style={{ color: KJ_MUTED }}>{event.note}</p>}

      {showMap && event.location && (
        <div className="rounded-xl overflow-hidden border mb-5" style={{ borderColor: `${themeColor}40` }}>
          <iframe
            title={`Peta ${event.name}`}
            src={`https://maps.google.com/maps?q=${encodeURIComponent(event.location)}&z=15&output=embed`}
            className="w-full h-48 block"
            style={{ border: 0, filter: 'grayscale(0.35) contrast(1.05)' }}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      )}

      <div className="flex flex-wrap justify-center gap-2">
        {showMapsButton && event.mapsUrl && (
          <a
            href={event.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-[11px] font-semibold uppercase tracking-[0.18em]"
            style={{ backgroundColor: themeColor, color: '#1C1714' }}
          >
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="M12 21s-7-6.2-7-12a7 7 0 0114 0c0 5.8-7 12-7 12z" />
              <circle cx="12" cy="9" r="2.5" />
            </svg>
            Petunjuk Arah
          </a>
        )}
        <a
          href={calendarUrl(event, coupleTitle)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border text-[11px] font-semibold uppercase tracking-[0.18em]"
          style={{ borderColor: themeColor, color: themeColor }}
        >
          <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <rect x="3" y="5" width="18" height="16" rx="2" />
            <path d="M3 10h18M8 3v4M16 3v4" />
          </svg>
          Simpan Tanggal
        </a>
      </div>
    </motion.div>
  )
}

export function EventSection({ data, props }: SectionComponentProps) {
  const { themeColor, bgColor, textColor } = getColors(props)
  const title = (props.title as string) || 'Rangkaian Acara'
  const countdownTitle = (props.countdownTitle as string) || 'Menuju Hari Bahagia'
  const intro = (props.intro as string) || ''
  const showCountdown = (props.showCountdown as boolean) ?? true
  const showMap = (props.showMap as boolean) ?? true
  const showMapsButton = (props.showMapsButton as boolean) ?? true
  const showDresscode = (props.showDresscode as boolean) ?? true

  if (data.events.length === 0) return null
  const targetISO = (props.targetDate as string) || data.events[0].startTime
  const coupleTitle = `Pernikahan ${data.groomName} & ${data.brideName}`

  return (
    <KencanaSection bgColor={bgColor} textColor={textColor} themeColor={themeColor}>
      <FadeInView variants={staggerContainer} className="max-w-3xl mx-auto">
        {showCountdown && (
          <motion.div variants={fadeUp} className="mb-20 text-center">
            <p className="text-[11px] uppercase tracking-[0.35em] mb-6" style={{ color: themeColor }}>{countdownTitle}</p>
            <Countdown targetISO={targetISO} themeColor={themeColor} />
          </motion.div>
        )}

        <SectionHeading eyebrow="Save the Date" title={title} color={themeColor} />
        {intro && (
          <motion.p variants={fadeUp} className="max-w-lg mx-auto text-center leading-relaxed mb-12">{intro}</motion.p>
        )}

        <div className={`grid gap-8 ${data.events.length > 1 ? 'md:grid-cols-2' : 'max-w-md mx-auto'}`}>
          {data.events.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              timezone={data.timezone}
              coupleTitle={coupleTitle}
              themeColor={themeColor}
              showMap={showMap}
              showMapsButton={showMapsButton}
              showDresscode={showDresscode}
            />
          ))}
        </div>
      </FadeInView>
    </KencanaSection>
  )
}

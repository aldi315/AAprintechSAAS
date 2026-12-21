'use client'
/**
 * Premium EventSection — judul + tanggal bergaris, hitung mundur, tombol simpan
 * ke kalender, kartu acara dan peta tersemat. Gaya kartu (preset):
 *  card : kartu dengan ikon cincin, tanggal & jam dua kolom, lokasi, tombol lokasi
 *  side : kartu dengan pita nama acara vertikal di sisi kiri/kanan (selang-seling)
 */
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'
import type { WeddingEventDTO } from '@/core/entities/invitation-render.entity'
import { staggerContainer, fadeUp } from '@/presentation/invitation/components/animations/presets'
import { FadeInView } from '@/presentation/invitation/components/animations/FadeInView'
import { resolveStyle, formatDate, formatTime, tzLabel, mainEvent, SectionTitle, PSection, PButton, Icon, isDark, type PremiumStyle } from './shared'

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

function Countdown({ s, targetISO }: { s: PremiumStyle; targetISO: string }) {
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
    <div className="grid grid-cols-4 gap-2.5">
      {items.map(([value, label]) => (
        <div key={label} className="py-3 text-center shadow-[0_6px_14px_-6px_rgba(0,0,0,0.4)]" style={{ backgroundColor: s.c.primary, color: s.c.onPrimary, borderRadius: Math.min(s.preset.radius, 10) }}>
          <p className="text-[28px] leading-none tabular-nums" style={{ fontFamily: s.font.title, fontWeight: 700 }}>{value === null ? '-' : value}</p>
          <p className="text-xs mt-1">{label}</p>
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

function EventDetails({ s, event, timezone, showDresscode, ink }: { s: PremiumStyle; event: WeddingEventDTO; timezone: string; showDresscode: boolean; ink: string }) {
  const tz = tzLabel(timezone)
  const [place, ...rest] = (event.location ?? '').split(',')
  return (
    <>
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="flex flex-col items-center">
          <span style={{ color: s.c.primary }}>{Icon.calendarLg}</span>
          <p className="mt-3 font-bold text-[15px]">{formatDate(event.startTime, timezone, { weekday: 'long' })},</p>
          <p className="text-sm">{formatDate(event.startTime, timezone, { day: '2-digit', month: 'long', year: 'numeric' })}</p>
        </div>
        <div className="flex flex-col items-center">
          <span style={{ color: s.c.primary }}>{Icon.clockLg}</span>
          <p className="mt-3 font-bold text-[15px]">{formatTime(event.startTime, timezone)} {tz}</p>
          <p className="text-sm">{event.endTime ? `s/d ${formatTime(event.endTime, timezone)} ${tz}` : 'Sampai Selesai'}</p>
        </div>
      </div>
      {event.location && (
        <p className="text-sm leading-relaxed mb-6" style={{ color: ink }}>
          <span className="font-bold">{place.trim()}</span>
          {rest.length > 0 && <>:<br />{rest.join(',').trim()}</>}
        </p>
      )}
      {showDresscode && event.dresscode && <p className="text-sm mb-6">Dresscode: {event.dresscode}</p>}
      {event.note && <p className="text-sm italic mb-6">{event.note}</p>}
      {event.mapsUrl && <PButton s={s} href={event.mapsUrl} icon={Icon.pin} className="w-full">Kunjungi Lokasi</PButton>}
    </>
  )
}

function EventCard({ s, event, timezone, showDresscode, index, icon = 'rings' }: { s: PremiumStyle; event: WeddingEventDTO; timezone: string; showDresscode: boolean; index: number; icon?: string }) {
  const { c, font, preset } = s
  const cardBg = c.surface
  const ink = isDark(cardBg) ? '#FFFFFF' : c.text

  if (preset.event === 'side') {
    const right = index % 2 === 1
    return (
      <motion.div variants={fadeUp} className={`flex ${right ? 'flex-row-reverse' : ''} overflow-hidden shadow-[0_18px_40px_-18px_rgba(0,0,0,0.35)]`} style={{ backgroundColor: cardBg, color: ink, borderRadius: preset.radius }}>
        <div className="w-14 shrink-0 flex items-center justify-center" style={{ backgroundColor: `${c.primary}33` }}>
          <h3 className="text-2xl whitespace-nowrap [writing-mode:vertical-rl] rotate-180" style={{ fontFamily: font.title, color: c.heading, fontWeight: preset.titleWeight }}>{event.name}</h3>
        </div>
        <div className="flex-1 px-5 py-7 text-center">
          <EventDetails s={s} event={event} timezone={timezone} showDresscode={showDresscode} ink={ink} />
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      variants={fadeUp}
      className="px-6 py-8 text-center shadow-[0_18px_40px_-18px_rgba(0,0,0,0.35)] border-t-2 border-b-[3px]"
      style={{ backgroundColor: cardBg, borderColor: c.primary, color: ink, borderRadius: preset.radius }}
    >
      <div className="w-14 h-14 mx-auto flex items-center justify-center mb-3" style={{ backgroundColor: c.primary, color: c.onPrimary, borderRadius: Math.min(preset.radius * 2, 14) }}>
        {icon === 'calendar' ? Icon.calendarLg : Icon.rings}
      </div>
      <h3 className="text-[28px] mb-6" style={{ fontFamily: font.title, color: isDark(cardBg) ? c.primary : c.heading, fontWeight: preset.titleWeight }}>{event.name}</h3>
      <EventDetails s={s} event={event} timezone={timezone} showDresscode={showDresscode} ink={ink} />
    </motion.div>
  )
}

export function EventSection({ data, props }: SectionComponentProps) {
  const s = resolveStyle(props)
  const { c, font } = s
  const titleTop = (props.titleTop as string) ?? 'Our Special'
  const title = (props.title as string) || 'Wedding Event'
  const intro = (props.intro as string) || ''
  const showCountdown = (props.showCountdown as boolean) ?? true
  const showMap = (props.showMap as boolean) ?? true
  const showDresscode = (props.showDresscode as boolean) ?? true
  const calendarText = (props.calendarText as string) || 'Simpan ke Kalender'

  if (data.events.length === 0) return null
  const main = mainEvent(data)
  const targetISO = (props.targetDate as string) || main.startTime
  const calendarPrefix = (props.calendarPrefix as string) || 'Pernikahan'
  const coupleTitle = `${calendarPrefix} ${data.groomName}${data.brideName.trim() ? ` & ${data.brideName}` : ''}`
  const mapEvent = [...data.events].reverse().find((e) => e.location)

  return (
    <PSection s={s} dataPm="event">
      <FadeInView variants={staggerContainer} className="max-w-md mx-auto">
        <motion.div variants={fadeUp}>
          <SectionTitle s={s} top={titleTop} bottom={title} ornament={false} className="mb-6" />
          <div className="flex items-center gap-3 mb-8">
            <span className="h-px flex-1" style={{ backgroundColor: c.primary }} />
            <p className="text-lg" style={{ fontFamily: font.eyebrow, color: c.primary }}>{formatDate(main.startTime, data.timezone)}</p>
            <span className="h-px flex-1" style={{ backgroundColor: c.primary }} />
          </div>
          {intro && <p className="text-center text-sm leading-relaxed mb-8 whitespace-pre-line">{intro}</p>}
        </motion.div>

        {showCountdown && (
          <motion.div variants={fadeUp} className="mb-6">
            <Countdown s={s} targetISO={targetISO} />
          </motion.div>
        )}
        <motion.div variants={fadeUp} className="text-center mb-14">
          <PButton s={s} href={calendarUrl(main, coupleTitle)} icon={Icon.calendar} className="w-full">{calendarText}</PButton>
        </motion.div>

        <div className="space-y-10">
          {data.events.map((event, i) => (
            <EventCard key={event.id} s={s} event={event} timezone={data.timezone} showDresscode={showDresscode} index={i} icon={(props.icon as string) || 'rings'} />
          ))}
        </div>

        {showMap && mapEvent?.location && (
          <motion.div variants={fadeUp} className="mt-12 p-2" style={{ backgroundColor: c.primary, borderRadius: s.preset.radius }}>
            <iframe
              title={`Peta ${mapEvent.name}`}
              src={`https://maps.google.com/maps?q=${encodeURIComponent(mapEvent.location)}&z=15&output=embed`}
              className="w-full h-72 block"
              style={{ border: 0, borderRadius: Math.max(0, s.preset.radius - 4) }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </motion.div>
        )}
      </FadeInView>
    </PSection>
  )
}

'use client'
/**
 * Spotiviw EventSection — "Time & Location" bergaya daftar konser:
 * blok tanggal di kiri, nama acara, jam, tempat, dresscode, dan tombol Google Maps.
 */
import { motion } from 'framer-motion'
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'
import { FadeInView } from '@/presentation/invitation/components/animations/FadeInView'
import { staggerContainer, fadeUp } from '@/presentation/invitation/components/animations/presets'
import { getColors, formatDate, formatTime, tzLabel, Icon, SpotiviwSection, SectionTitle, SV_MUTED, SV_SURFACE } from './shared'

export function EventSection({ data, props }: SectionComponentProps) {
  const { themeColor, bgColor, textColor } = getColors(props)
  const title = (props.title as string) || 'Time & Location'
  const showMapsButton = (props.showMapsButton as boolean) ?? true
  const showDresscode = (props.showDresscode as boolean) ?? true
  const tz = data.timezone
  const events = [...data.events].sort((a, b) => a.startTime.localeCompare(b.startTime))

  return (
    <SpotiviwSection bgColor={bgColor} textColor={textColor} anchor="event">
      <FadeInView variants={staggerContainer}>
        <SectionTitle>{title}</SectionTitle>
        {events.length === 0 ? (
          <p className="rounded-2xl p-6 text-center text-sm" style={{ backgroundColor: SV_SURFACE, color: SV_MUTED }}>Detail acara akan segera diumumkan.</p>
        ) : (
          <div className="space-y-3">
            {events.map((ev) => {
              const end = ev.endTime ? formatTime(ev.endTime, tz) : 'Selesai'
              return (
                <motion.article key={ev.id} variants={fadeUp} className="rounded-2xl p-5" style={{ backgroundColor: SV_SURFACE }}>
                  <div className="flex gap-4">
                    <div className="flex w-14 shrink-0 flex-col items-center rounded-xl py-2" style={{ backgroundColor: `${themeColor}1F`, color: themeColor }}>
                      <span className="text-[10px] font-bold uppercase">{formatDate(ev.startTime, tz, { month: 'short' })}</span>
                      <span className="text-2xl font-extrabold leading-none">{formatDate(ev.startTime, tz, { day: 'numeric' })}</span>
                      <span className="mt-0.5 text-[10px] font-semibold uppercase">{formatDate(ev.startTime, tz, { weekday: 'short' })}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-xl font-extrabold tracking-tight">{ev.name}</h3>
                      <p className="mt-0.5 text-sm font-semibold">{formatDate(ev.startTime, tz)}</p>
                      <p className="text-sm" style={{ color: SV_MUTED }}>
                        {formatTime(ev.startTime, tz)} – {end} {tzLabel(tz)}
                      </p>
                    </div>
                  </div>

                  {ev.location && (
                    <p className="mt-4 flex gap-2 text-sm leading-relaxed" style={{ color: SV_MUTED }}>
                      <Icon.pin className="mt-0.5 size-4 shrink-0" />
                      <span className="whitespace-pre-line">{ev.location}</span>
                    </p>
                  )}
                  {showDresscode && ev.dresscode && (
                    <p className="mt-2 text-xs" style={{ color: SV_MUTED }}>Dresscode: <span className="font-semibold" style={{ color: textColor }}>{ev.dresscode}</span></p>
                  )}
                  {showMapsButton && ev.mapsUrl && (
                    <a
                      href={ev.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full border text-[11px] font-extrabold uppercase tracking-[0.16em] transition-colors hover:bg-white/5"
                      style={{ borderColor: `${textColor}55` }}
                    >
                      <Icon.pin className="size-4" />
                      Google Maps
                    </a>
                  )}
                </motion.article>
              )
            })}
          </div>
        )}
      </FadeInView>
    </SpotiviwSection>
  )
}

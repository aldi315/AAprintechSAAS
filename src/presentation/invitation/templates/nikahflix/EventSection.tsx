'use client'
/**
 * Nikahflix EventSection — "Time & Location" sebagai kartu episode jadwal.
 */
import { motion } from 'framer-motion'
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'
import { staggerContainer, fadeUp } from '@/presentation/invitation/components/animations/presets'
import { FadeInView } from '@/presentation/invitation/components/animations/FadeInView'
import { tzLabel } from '@/lib/event-time'
import { getColors, formatDateLong, formatTime, NF_MUTED, NF_SURFACE } from './shared'

export function EventSection({ data, props }: SectionComponentProps) {
  const { themeColor, bgColor, textColor } = getColors(props)
  const title = (props.title as string) || 'Time & Location'
  const venueNote = (props.venueNote as string) || ''
  const showMapsButton = (props.showMapsButton as boolean) ?? true
  const showDresscode = (props.showDresscode as boolean) ?? true
  const imageUrl = (props.imageUrl as string) || ''

  if (data.events.length === 0) return null

  return (
    <div className="w-full py-12 px-6" style={{ backgroundColor: bgColor, color: textColor }}>
      <FadeInView variants={staggerContainer} className="max-w-xl mx-auto">
        <motion.h2 variants={fadeUp} className="text-3xl font-bold uppercase mb-6">{title}</motion.h2>
        {imageUrl && (
          <motion.div variants={fadeUp} className="aspect-video rounded-lg overflow-hidden mb-6">
            <img src={imageUrl} alt={title} className="w-full h-full object-cover" />
          </motion.div>
        )}

        <div className="space-y-4">
          {data.events.map((event, idx) => (
            <motion.div
              key={event.id}
              variants={fadeUp}
              className="rounded-lg p-5 border-l-4"
              style={{ backgroundColor: NF_SURFACE, borderColor: themeColor }}
            >
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] mb-1" style={{ color: themeColor }}>
                Episode {idx + 1}
              </p>
              <h3 className="text-xl font-bold mb-3">{event.name}</h3>
              <div className="text-sm space-y-1 mb-3">
                <p>{formatDateLong(event.startTime, data.timezone)}</p>
                <p style={{ color: NF_MUTED }}>
                  {formatTime(event.startTime, data.timezone)}
                  {event.endTime ? ` – ${formatTime(event.endTime, data.timezone)}` : ' – Selesai'} {tzLabel(data.timezone)}
                </p>
              </div>
              {venueNote && <p className="text-sm font-semibold">{venueNote}</p>}
              {event.location && <p className="text-sm leading-relaxed" style={{ color: '#D2D2D2' }}>{event.location}</p>}
              {showDresscode && event.dresscode && (
                <p className="text-xs mt-2" style={{ color: NF_MUTED }}>Dresscode: {event.dresscode}</p>
              )}
              {showMapsButton && event.mapsUrl && (
                <a
                  href={event.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block mt-4 px-5 py-2 rounded text-[11px] font-bold uppercase tracking-[0.15em] text-white"
                  style={{ backgroundColor: themeColor }}
                >
                  Buka di Google Maps &gt;&gt;
                </a>
              )}
            </motion.div>
          ))}
        </div>
      </FadeInView>
    </div>
  )
}

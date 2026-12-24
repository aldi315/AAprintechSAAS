'use client'
/**
 * Daftar ucapan & doa tamu di bagian RSVP. Warna mengikuti tema lewat props,
 * teks memakai warna induk (currentColor) agar cocok di latar terang maupun gelap.
 */
import type { WishDTO } from '@/core/entities/invitation-render.entity'

const ATTENDANCE_LABEL: Record<WishDTO['attendance'], string | null> = {
  ATTENDING: 'Hadir',
  NOT_ATTENDING: 'Tidak hadir',
  MAYBE: 'Masih ragu',
  UNKNOWN: null,
}

function timeAgo(iso: string): string {
  const diff = Math.max(0, Date.now() - new Date(iso).getTime())
  const min = Math.floor(diff / 60_000)
  if (min < 1) return 'baru saja'
  if (min < 60) return `${min} menit lalu`
  const hour = Math.floor(min / 60)
  if (hour < 24) return `${hour} jam lalu`
  const day = Math.floor(hour / 24)
  if (day < 30) return `${day} hari lalu`
  return new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta' })
}

export function WishesList({
  wishes,
  accent,
  surface = 'rgba(255,255,255,0.08)',
  textColor,
  radius = 12,
  className = '',
  titleFont,
}: {
  wishes: WishDTO[]
  /** Warna aksen tema (nama & label hadir) */
  accent: string
  /** Latar tiap kartu ucapan */
  surface?: string
  /** Warna teks di dalam kartu ucapan (judul daftar memakai warna bagian) */
  textColor?: string
  radius?: number
  className?: string
  titleFont?: string
}) {
  if (wishes.length === 0) return null

  return (
    <div className={`mt-8 ${className}`}>
      <p className="mb-3 text-center text-sm font-semibold" style={titleFont ? { fontFamily: titleFont } : undefined}>
        {wishes.length} ucapan &amp; doa
      </p>
      <ul className="max-h-[26rem] space-y-3 overflow-y-auto pr-1 text-left" style={{ scrollbarWidth: 'thin' }}>
        {wishes.map((w) => {
          const label = ATTENDANCE_LABEL[w.attendance]
          return (
            <li key={w.id} className="p-4" style={{ backgroundColor: surface, borderRadius: radius, ...(textColor ? { color: textColor } : {}) }}>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="text-sm font-bold" style={{ color: accent }}>{w.name}</span>
                {label && (
                  <span className="rounded-full px-2 py-0.5 text-[10px] font-semibold" style={{ backgroundColor: `color-mix(in srgb, ${accent} 15%, transparent)`, color: accent }}>
                    {label}
                  </span>
                )}
              </div>
              <p className="mt-1.5 whitespace-pre-line break-words text-sm leading-relaxed opacity-90">{w.message}</p>
              <p className="mt-2 text-[11px] opacity-60">{timeAgo(w.createdAt)}</p>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

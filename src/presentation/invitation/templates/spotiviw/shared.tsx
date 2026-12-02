'use client'
/**
 * Spotiviw — shared tokens, font, ikon & helper.
 * Gaya "aplikasi streaming musik": latar hitam pekat, kartu abu gelap, aksen hijau neon,
 * tipografi sans tebal, kartu "artis" bergradasi, daftar lagu sebagai kisah cinta.
 * Semua ikon digambar sendiri (tanpa logo/merek pihak ketiga).
 */
import { Figtree } from 'next/font/google'
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'

// Font di-load di sini agar juga tersedia di editor & preview template
const figtree = Figtree({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800', '900'], display: 'swap' })

export const SV_GREEN = '#2BD46B'
export const SV_BG = '#0E0E0E'
export const SV_SURFACE = '#1C1C1C'
export const SV_SURFACE_2 = '#272727'
export const SV_TEXT = '#FFFFFF'
export const SV_MUTED = '#A7A7A7'

export const SV_FONT = `${figtree.style.fontFamily}, "Figtree", system-ui, sans-serif`

/** Gradasi kartu "artis" & "playlist" — dipilih bergiliran */
export const SV_GRADIENTS = [
  'linear-gradient(160deg, #8C1A6A 0%, #3B0B35 100%)',
  'linear-gradient(160deg, #0E7C86 0%, #07363C 100%)',
  'linear-gradient(160deg, #B4541E 0%, #4A1F0A 100%)',
  'linear-gradient(160deg, #4338CA 0%, #1E1B4B 100%)',
  'linear-gradient(160deg, #15803D 0%, #052E16 100%)',
]

export function getColors(props: SectionComponentProps['props']) {
  return {
    themeColor: (props.themeColor as string) || SV_GREEN,
    bgColor: (props.bgColor as string) || SV_BG,
    textColor: (props.textColor as string) || SV_TEXT,
  }
}

/** Ambil nama panggilan (kata pertama) */
export function nickname(fullName: string) {
  return fullName.trim().split(/\s+/)[0] ?? fullName
}

/** Format tanggal di zona waktu undangan agar server & client identik (hindari hydration mismatch) */
export function formatDate(iso: string, timeZone: string, opts: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) {
  return new Date(iso).toLocaleDateString('id-ID', { ...opts, timeZone })
}

export function formatTime(iso: string, timeZone: string) {
  return new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone })
}

export function tzLabel(timeZone: string) {
  if (timeZone === 'Asia/Makassar') return 'WITA'
  if (timeZone === 'Asia/Jayapura') return 'WIT'
  return 'WIB'
}

/** Semua foto yang tersedia untuk kolase: gallery → coverImage → props */
export function photoPool(data: SectionComponentProps['data'], extra: string[] = []) {
  const urls = [...extra, ...data.gallery.map((g) => g.url), data.coverImage].filter((u): u is string => !!u)
  return [...new Set(urls)]
}

/** Event untuk mengontrol musik dari kontrol mana pun di halaman */
export const SV_TOGGLE_EVENT = 'spotiviw-toggle-music'
export const SV_STATE_EVENT = 'spotiviw-music-state'

/** Pembungkus section: kolom ponsel di tengah layar, latar hitam */
export function SpotiviwSection({
  children,
  bgColor,
  textColor,
  anchor,
  className = '',
}: {
  children: React.ReactNode
  bgColor: string
  textColor: string
  /** penanda untuk navigasi bawah (home, couple, event, gift, wish) */
  anchor?: string
  className?: string
}) {
  return (
    <div data-sv={anchor} className={`w-full scroll-mt-4 ${className}`} style={{ backgroundColor: bgColor, color: textColor, fontFamily: SV_FONT }}>
      <div className="mx-auto w-full max-w-md px-5 py-10">{children}</div>
    </div>
  )
}

export function SectionTitle({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-3">
      <h2 className="text-2xl font-extrabold tracking-tight">{children}</h2>
      {action}
    </div>
  )
}

/* ─────────────────────────── Ikon (SVG orisinal) ─────────────────────────── */

type IconProps = { className?: string }

/** Logo Spotiviw: lingkaran dengan gelombang suara & hati kecil */
export function SpotiviwMark({ color = SV_GREEN, className = '' }: { color?: string; className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <circle cx="20" cy="20" r="19" fill={color} />
      <g stroke="#0E0E0E" strokeWidth="2.6" strokeLinecap="round">
        <path d="M11 22v-4" />
        <path d="M15.5 26V14" />
        <path d="M24.5 26V14" />
        <path d="M29 22v-4" />
      </g>
      <path d="M20 23.6l-2.6-2.5a1.7 1.7 0 0 1 2.6-2.2 1.7 1.7 0 0 1 2.6 2.2z" fill="#0E0E0E" />
    </svg>
  )
}

export const Icon = {
  play: ({ className }: IconProps) => (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" /></svg>
  ),
  pause: ({ className }: IconProps) => (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden><rect x="6" y="5" width="4" height="14" rx="1.2" /><rect x="14" y="5" width="4" height="14" rx="1.2" /></svg>
  ),
  prev: ({ className }: IconProps) => (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden><rect x="5" y="5" width="2.6" height="14" rx="1" /><path d="M19 6.2v11.6a.9.9 0 0 1-1.4.75L9.3 12.75a.9.9 0 0 1 0-1.5l8.3-5.8A.9.9 0 0 1 19 6.2z" /></svg>
  ),
  next: ({ className }: IconProps) => (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden><rect x="16.4" y="5" width="2.6" height="14" rx="1" /><path d="M5 6.2v11.6a.9.9 0 0 0 1.4.75l8.3-5.8a.9.9 0 0 0 0-1.5L6.4 5.45A.9.9 0 0 0 5 6.2z" /></svg>
  ),
  shuffle: ({ className }: IconProps) => (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M16 4h4v4M4 20 20 4M20 16v4h-4M15 15l5 5M4 4l5 5" /></svg>
  ),
  repeat: ({ className }: IconProps) => (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M17 2l3 3-3 3" /><path d="M4 11V9a4 4 0 0 1 4-4h12" /><path d="M7 22l-3-3 3-3" /><path d="M20 13v2a4 4 0 0 1-4 4H4" /></svg>
  ),
  heart: ({ className, filled = false }: IconProps & { filled?: boolean }) => (
    <svg viewBox="0 0 24 24" className={className} fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden><path d="M12 20.5s-7.5-4.6-9.2-9.4C1.6 7.6 4 4.5 7.3 4.5c2 0 3.6 1.1 4.7 2.7 1.1-1.6 2.7-2.7 4.7-2.7 3.3 0 5.7 3.1 4.5 6.6-1.7 4.8-9.2 9.4-9.2 9.4z" /></svg>
  ),
  pin: ({ className }: IconProps) => (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
  ),
  calendar: ({ className }: IconProps) => (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" /><path d="M8 3v4M16 3v4M3.5 10h17" /></svg>
  ),
  home: ({ className }: IconProps) => (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden><path d="M12 3.2 2.8 11a1 1 0 0 0 1.3 1.5l.9-.8V20a1 1 0 0 0 1 1h4v-5.5h4V21h4a1 1 0 0 0 1-1v-8.3l.9.8A1 1 0 0 0 21.2 11z" /></svg>
  ),
  users: ({ className }: IconProps) => (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden><circle cx="9" cy="8" r="3.6" /><path d="M2.5 19.5c0-3.3 2.9-5.5 6.5-5.5s6.5 2.2 6.5 5.5v.5h-13z" /><circle cx="17" cy="9" r="2.8" /><path d="M16.8 13.6c2.9.1 4.7 2 4.7 4.8v.6h-4.3c0-2-.8-3.9-2.3-5.1.6-.2 1.2-.3 1.9-.3z" /></svg>
  ),
  gift: ({ className }: IconProps) => (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden><path d="M3 9.5A1.5 1.5 0 0 1 4.5 8h15A1.5 1.5 0 0 1 21 9.5V12H3z" /><path d="M4 13h7v8H5.5A1.5 1.5 0 0 1 4 19.5zM13 13h7v6.5a1.5 1.5 0 0 1-1.5 1.5H13z" /><path d="M12 8c-1-2.8-3-4.5-4.8-4.2C5.5 4 5.3 6.6 7.4 7.6M12 8c1-2.8 3-4.5 4.8-4.2 1.7.2 1.9 2.8-.2 3.8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
  ),
  chat: ({ className }: IconProps) => (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden><path d="M4 4.5h16A1.5 1.5 0 0 1 21.5 6v10a1.5 1.5 0 0 1-1.5 1.5H9l-4.6 3.3A.9.9 0 0 1 3 20V6A1.5 1.5 0 0 1 4.5 4.5z" /></svg>
  ),
  instagram: ({ className }: IconProps) => (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none" /></svg>
  ),
  copy: ({ className }: IconProps) => (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden><rect x="8.5" y="8.5" width="12" height="12" rx="2.5" /><path d="M15.5 8.5V6a2.5 2.5 0 0 0-2.5-2.5H6A2.5 2.5 0 0 0 3.5 6v7A2.5 2.5 0 0 0 6 15.5h2.5" /></svg>
  ),
  live: ({ className }: IconProps) => (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><circle cx="12" cy="12" r="2.5" fill="currentColor" /><path d="M7.8 7.8a6 6 0 0 0 0 8.4M16.2 7.8a6 6 0 0 1 0 8.4M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14" /></svg>
  ),
}

/** Bar ekualiser kecil yang bergoyang saat musik diputar */
export function Equalizer({ color, playing }: { color: string; playing: boolean }) {
  return (
    <span className="inline-flex h-3.5 items-end gap-[2px]" aria-hidden>
      {[0, 1, 2, 3].map((i) => (
        <span
          key={i}
          className="w-[3px] rounded-sm"
          style={{
            backgroundColor: color,
            height: playing ? undefined : '35%',
            animation: playing ? `sv-eq 0.9s ${i * 0.15}s ease-in-out infinite alternate` : undefined,
          }}
        />
      ))}
      <style>{'@keyframes sv-eq{0%{height:20%}100%{height:100%}}'}</style>
    </span>
  )
}

'use client'
/**
 * Kencana Jawi — shared tokens, font & ornamen.
 * Gaya "Jawa modern / dark luxury": latar sogan gelap, aksen emas (kencana),
 * ornamen gunungan & motif kawung yang digambar sebagai SVG orisinal.
 */
import { Cormorant_Garamond, Pinyon_Script } from 'next/font/google'
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'

// Font di-load di sini agar juga tersedia di editor & preview template
const cormorant = Cormorant_Garamond({ subsets: ['latin'], weight: ['400', '500', '600'], style: ['normal', 'italic'], display: 'swap' })
const pinyon = Pinyon_Script({ subsets: ['latin'], weight: ['400'], display: 'swap' })

export const KJ_GOLD = '#C9A45C'
export const KJ_GOLD_SOFT = '#E6D2A0'
export const KJ_BG = '#1C1714'
export const KJ_SURFACE = '#27201B'
export const KJ_TEXT = '#F2E8D5'
export const KJ_MUTED = '#B5A68C'
export const KJ_MAROON = '#6E2B26'

export const KJ_SERIF = `${cormorant.style.fontFamily}, "Cormorant Garamond", Georgia, serif`
export const KJ_SCRIPT = `${pinyon.style.fontFamily}, "Great Vibes", cursive`

export function getColors(props: SectionComponentProps['props']) {
  return {
    themeColor: (props.themeColor as string) || KJ_GOLD,
    bgColor: (props.bgColor as string) || KJ_BG,
    textColor: (props.textColor as string) || KJ_TEXT,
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

/** Label zona waktu singkat untuk Indonesia */
export function tzLabel(timeZone: string) {
  if (timeZone === 'Asia/Makassar') return 'WITA'
  if (timeZone === 'Asia/Jayapura') return 'WIT'
  return 'WIB'
}

/** Motif kawung (empat kelopak mengelilingi titik) sebagai background-image SVG berulang */
export function kawungPattern(color: string, opacity = 0.08) {
  const dot = opacity * 1.6
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48'><g fill='none' stroke='${color}' stroke-opacity='${opacity}' stroke-width='1.2'><ellipse cx='24' cy='11' rx='7' ry='10'/><ellipse cx='24' cy='37' rx='7' ry='10'/><ellipse cx='11' cy='24' rx='10' ry='7'/><ellipse cx='37' cy='24' rx='10' ry='7'/></g><g fill='${color}' fill-opacity='${dot}'><circle cx='24' cy='24' r='1.6'/><circle cx='0' cy='0' r='1.6'/><circle cx='48' cy='48' r='1.6'/><circle cx='0' cy='48' r='1.6'/><circle cx='48' cy='0' r='1.6'/></g></svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}

/** Gunungan bergaya — siluet daun meruncing dengan pohon hayat & gerbang */
export function Gunungan({ color = KJ_GOLD, className = '' }: { color?: string; className?: string }) {
  return (
    <svg viewBox="0 0 100 130" className={className} fill="none" stroke={color} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M50 3 C70 28 94 58 92 96 Q91 112 80 120 L20 120 Q9 112 8 96 C6 58 30 28 50 3 Z" strokeWidth="2" />
      <path d="M50 14 C66 36 84 62 82 94 Q81 106 73 112 L27 112 Q19 106 18 94 C16 62 34 36 50 14 Z" strokeWidth="1" opacity="0.7" />
      {/* Pohon hayat */}
      <path d="M50 30 L50 92" strokeWidth="1.6" />
      <path d="M50 44 C42 40 36 44 32 52 M50 44 C58 40 64 44 68 52" strokeWidth="1.2" />
      <path d="M50 58 C40 54 32 60 28 70 M50 58 C60 54 68 60 72 70" strokeWidth="1.2" />
      <path d="M50 72 C42 70 36 76 34 84 M50 72 C58 70 64 76 66 84" strokeWidth="1.2" />
      <circle cx="50" cy="30" r="2.4" fill={color} stroke="none" />
      {/* Gerbang */}
      <path d="M38 112 L38 98 Q50 88 62 98 L62 112" strokeWidth="1.4" />
      <path d="M50 93 L50 112" strokeWidth="1" />
      <path d="M14 126 L86 126" strokeWidth="1.6" />
    </svg>
  )
}

/** Pemisah: garis – belah ketupat – garis */
export function Divider({ color = KJ_GOLD, className = '' }: { color?: string; className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden>
      <span className="h-px w-14" style={{ background: `linear-gradient(to left, ${color}, transparent)` }} />
      <svg viewBox="0 0 20 20" className="w-3.5 h-3.5" fill="none" stroke={color} strokeWidth="1.5">
        <path d="M10 1 L19 10 L10 19 L1 10 Z" />
        <path d="M10 6 L14 10 L10 14 L6 10 Z" fill={color} />
      </svg>
      <span className="h-px w-14" style={{ background: `linear-gradient(to right, ${color}, transparent)` }} />
    </div>
  )
}

/** Ornamen sudut — sulur sederhana; diputar via className untuk sudut lain */
export function CornerOrnament({ color = KJ_GOLD, className = '' }: { color?: string; className?: string }) {
  return (
    <svg viewBox="0 0 80 80" className={className} fill="none" stroke={color} strokeWidth="1.2" strokeLinecap="round" aria-hidden>
      <path d="M4 76 L4 4 L76 4" />
      <path d="M10 70 L10 10 L70 10" opacity="0.6" />
      <path d="M10 10 C26 12 34 20 36 36 C20 34 12 26 10 10 Z" />
      <path d="M18 18 C24 20 28 24 30 30" opacity="0.7" />
      <circle cx="44" cy="10" r="2" fill={color} stroke="none" />
      <circle cx="10" cy="44" r="2" fill={color} stroke="none" />
    </svg>
  )
}

/** Judul section: label kecil kapital + judul serif + divider */
export function SectionHeading({ eyebrow, title, color }: { eyebrow?: string; title: string; color: string }) {
  return (
    <div className="text-center mb-10">
      {eyebrow && (
        <p className="text-[11px] uppercase tracking-[0.35em] mb-3" style={{ color }}>{eyebrow}</p>
      )}
      <h2 className="text-4xl sm:text-5xl leading-tight" style={{ fontFamily: KJ_SCRIPT, color }}>{title}</h2>
      <Divider color={color} className="mt-4" />
    </div>
  )
}

/** Wrapper section dengan latar motif kawung tipis */
export function KencanaSection({ bgColor, textColor, themeColor, className = '', children }: {
  bgColor: string
  textColor: string
  themeColor: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <div
      className={`relative w-full overflow-hidden px-6 py-20 ${className}`}
      style={{ backgroundColor: bgColor, color: textColor, backgroundImage: kawungPattern(themeColor), fontFamily: KJ_SERIF }}
    >
      {children}
    </div>
  )
}

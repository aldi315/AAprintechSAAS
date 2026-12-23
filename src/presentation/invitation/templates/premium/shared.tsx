'use client'
/**
 * Premium family — helper bersama: resolusi preset + override warna dari props,
 * format tanggal, ornamen, judul section, tombol & ikon.
 */
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'
import { PREMIUM_FONTS } from './fonts'
import { getPreset, type PremiumPreset } from './presets'

export type Props = SectionComponentProps['props']

export interface PremiumStyle {
  preset: PremiumPreset
  c: PremiumPreset['colors']
  font: { eyebrow: string; title: string; names: string; body: string }
}

/** Preset dari props.preset, dengan override warna opsional dari editor */
export function resolveStyle(props: Props): PremiumStyle {
  const preset = getPreset(props.preset)
  const c = {
    ...preset.colors,
    ...(props.themeColor ? { primary: props.themeColor as string } : {}),
    ...(props.bgColor ? { bg: props.bgColor as string } : {}),
    ...(props.textColor ? { text: props.textColor as string } : {}),
  }
  const font = {
    eyebrow: PREMIUM_FONTS[preset.fonts.eyebrow],
    title: PREMIUM_FONTS[preset.fonts.title],
    names: PREMIUM_FONTS[preset.fonts.names],
    body: PREMIUM_FONTS[preset.fonts.body],
  }
  return { preset, c, font }
}

/** Warna menu bawah (latar putih): aksen tema, atau warna gelapnya bila aksen terlalu terang untuk dibaca */
export function navColorOf({ c, preset }: PremiumStyle) {
  if (preset.art?.navColor) return preset.art.navColor
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(c.primary.slice(i, i + 2), 16) / 255
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  const contrastOnWhite = 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05)
  return contrastOnWhite < 1.6 ? c.dark : c.primary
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
  return new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone }).replace(':', '.')
}

export function tzLabel(timeZone: string) {
  if (timeZone === 'Asia/Makassar') return 'WITA'
  if (timeZone === 'Asia/Jayapura') return 'WIT'
  return 'WIB'
}

/** Acara utama = acara terakhir (umumnya resepsi) */
export function mainEvent(data: SectionComponentProps['data']) {
  return data.events[data.events.length - 1]
}

/** Garis – hati – garis */
export function HeartDivider({ color, className = '' }: { color: string; className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden>
      <span className="h-px w-20" style={{ backgroundColor: color }} />
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke={color} strokeWidth="1.8">
        <path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z" />
      </svg>
      <span className="h-px w-20" style={{ backgroundColor: color }} />
    </div>
  )
}

/** Untaian daun — dipasang di sisi bingkai foto */
export function LeafSpray({ color = '#8A9A5B', className = '' }: { color?: string; className?: string }) {
  return (
    <svg viewBox="0 0 80 120" className={className} fill="none" aria-hidden>
      <path d="M60 116 C46 88 30 60 18 8" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
      {[
        [52, 98, -30], [44, 80, -40], [36, 62, -45], [28, 44, -50], [22, 26, -55],
      ].map(([x, y, r], i) => (
        <g key={i}>
          <ellipse cx={x + 9} cy={y} rx="9" ry="3.6" transform={`rotate(${r} ${x + 9} ${y})`} fill={color} opacity="0.85" />
          <ellipse cx={x - 7} cy={y + 4} rx="8" ry="3.2" transform={`rotate(${-r - 10} ${x - 7} ${y + 4})`} fill={color} opacity="0.65" />
        </g>
      ))}
      <circle cx="18" cy="8" r="3" fill="#E8C98F" />
      <circle cx="58" cy="108" r="2.5" fill="#E8C98F" />
    </svg>
  )
}

/** Rangkaian bunga horizontal — bunga tengah dengan daun menyebar ke dua sisi */
export function FloralCluster({ color, className = '' }: { color: string; className?: string }) {
  const petals = Array.from({ length: 8 }, (_, i) => i * 45)
  const leaves: [number, number, number][] = [[-62, 4, -18], [-46, -10, -38], [-34, 12, 10], [62, 4, 18], [46, -10, 38], [34, 12, -10], [-78, 14, -4], [78, 14, 4]]
  return (
    <svg viewBox="-100 -40 200 80" className={className} aria-hidden>
      {leaves.map(([x, y, r], i) => (
        <ellipse key={i} cx={x} cy={y} rx="16" ry="5" transform={`rotate(${r} ${x} ${y})`} fill={color} opacity={0.35 + (i % 3) * 0.15} />
      ))}
      <path d="M-90 16 Q-45 -6 0 6 Q45 -6 90 16" fill="none" stroke={color} strokeWidth="1.2" opacity="0.6" />
      {petals.map((r) => (
        <ellipse key={r} cx="0" cy="-12" rx="7" ry="13" transform={`rotate(${r})`} fill={color} opacity="0.55" />
      ))}
      {petals.map((r) => (
        <ellipse key={`i${r}`} cx="0" cy="-7" rx="4" ry="8" transform={`rotate(${r + 22})`} fill={color} opacity="0.8" />
      ))}
      <circle r="4" fill="#E8C98F" />
      {[[-22, -14], [24, -16], [-14, 22], [18, 20]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="3" fill={color} opacity="0.7" />
      ))}
    </svg>
  )
}

/** Ornamen sesuai preset (untuk kepala section & foto) */
export function PresetOrnament({ s, className = '' }: { s: PremiumStyle; className?: string }) {
  if (s.preset.ornament === 'floral') return <FloralCluster color={s.c.primary} className={className} />
  if (s.preset.ornament === 'leaf') return <HeartDivider color={s.c.primary} className={className} />
  return <span className={`block h-px w-24 mx-auto ${className}`} style={{ backgroundColor: s.c.primary }} aria-hidden />
}

/** Judul dua baris: eyebrow (aksen) + judul utama */
export function SectionTitle({ s, top, bottom, onDark = false, ornament = true, className = '' }: {
  s: PremiumStyle
  top?: string
  bottom: string
  onDark?: boolean
  ornament?: boolean
  className?: string
}) {
  const { c, font, preset } = s
  return (
    <div className={`text-center mb-10 ${className}`}>
      {ornament && <PresetOrnament s={s} className="mb-5 w-40 h-auto mx-auto" />}
      {top && <p className="text-[24px] leading-tight mb-1" style={{ fontFamily: font.eyebrow, color: c.primary }}>{top}</p>}
      <h2 className="text-[32px] leading-tight" style={{ fontFamily: font.title, color: onDark ? c.darkText : c.heading, fontWeight: preset.titleWeight }}>{bottom}</h2>
    </div>
  )
}

/** Tombol aksen sesuai preset */
export function PButton({ s, children, onClick, href, icon, variant = 'solid', className = '' }: {
  s: PremiumStyle
  children: React.ReactNode
  onClick?: () => void
  href?: string
  icon?: React.ReactNode
  variant?: 'solid' | 'outline'
  className?: string
}) {
  const { c, preset } = s
  const cls = `inline-flex items-center justify-center gap-2.5 px-6 py-3 text-[11px] font-bold uppercase tracking-[0.2em] transition-opacity hover:opacity-90 ${className}`
  const style = variant === 'solid'
    ? { backgroundColor: c.button ?? c.primary, color: c.onButton ?? c.onPrimary, borderRadius: preset.buttonRadius }
    : { border: `1px solid ${c.button ?? c.primary}`, color: c.button ?? c.primary, borderRadius: preset.buttonRadius }
  if (href) {
    return <a href={href} target="_blank" rel="noopener noreferrer" className={cls} style={style}>{icon}{children}</a>
  }
  return <button type="button" onClick={onClick} className={cls} style={style}>{icon}{children}</button>
}

/** Ikon garis sederhana (tanpa logo pihak ketiga) */
export const Icon = {
  envelope: (
    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path d="M3 10l9-6 9 6v9a1 1 0 01-1 1H4a1 1 0 01-1-1z" /><path d="M3 10l9 6 9-6" />
    </svg>
  ),
  pin: (
    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M12 21s-7-6.2-7-12a7 7 0 0114 0c0 5.8-7 12-7 12z" /><circle cx="12" cy="9" r="2.5" />
    </svg>
  ),
  calendar: (
    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" />
    </svg>
  ),
  calendarLg: (
    <svg viewBox="0 0 24 24" className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
      <rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4M7 14h2M11 14h2M15 14h2M7 17h2M11 17h2" />
    </svg>
  ),
  clockLg: (
    <svg viewBox="0 0 24 24" className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
      <circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" />
    </svg>
  ),
  rings: (
    <svg viewBox="0 0 32 32" className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <circle cx="12" cy="19" r="7" /><circle cx="20" cy="19" r="7" /><path d="M10 9l2-3h4l2 3-4 3z" />
    </svg>
  ),
  gift: (
    <svg viewBox="0 0 24 24" className="w-9 h-9" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
      <rect x="3" y="9" width="18" height="12" rx="1" /><path d="M2 9h20M12 9v12M12 9C9 9 7 4 9.5 4S12 9 12 9zM12 9c3 0 5-5 2.5-5S12 9 12 9z" />
    </svg>
  ),
  card: (
    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" />
    </svg>
  ),
  instagram: (
    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
    </svg>
  ),
  chat: (
    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path d="M21 12a8 8 0 01-11.8 7L4 20l1.1-4.6A8 8 0 1121 12z" />
    </svg>
  ),
}

/** Wrapper section standar: latar, warna teks, font isi, bingkai halaman opsional */
export function PSection({ s, tone = 'bg', className = '', dataPm, children }: {
  s: PremiumStyle
  tone?: 'bg' | 'alt' | 'dark'
  className?: string
  dataPm?: string
  children: React.ReactNode
}) {
  const { c, font } = s
  const bg = tone === 'dark' ? c.dark : tone === 'alt' ? c.alt : c.bg
  const color = tone === 'dark' ? c.darkText : c.text
  const frame = c.frame ? { boxShadow: `inset 10px 0 0 ${c.frame}, inset -10px 0 0 ${c.frame}` } : {}
  return (
    <section data-pm={dataPm} className={`relative w-full px-6 py-16 ${className}`} style={{ backgroundColor: bg, color, fontFamily: font.body, ...frame, ...artBackground(s, tone) }}>
      {children}
    </section>
  )
}

/**
 * Lukisan latar section (tema Luxury): lapisan warna `tint` di atas gambar.
 * tone 'alt' memakai art.alt, 'dark' memakai warna gelap preset semi-transparan.
 */
export function artBackground(s: PremiumStyle, tone: 'bg' | 'alt' | 'dark' = 'bg'): React.CSSProperties {
  const art = s.preset.art
  if (!art) return {}
  const url = tone === 'alt' ? (art.alt || art.section) : art.section
  if (!url) return {}
  const tint = tone === 'dark' ? `${s.c.dark}D9` : art.tint
  return {
    backgroundImage: `linear-gradient(${tint}, ${tint}), url("${url}")`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  }
}

/** true bila warna hex (#RGB/#RRGGBB/#RRGGBBAA) tergolong gelap — untuk memilih warna teks/ikon kontras */
export function isDark(color: string) {
  const m = color.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})(?:[0-9a-f]{2})?$/i)
  if (!m) return false
  const h = m[1].length === 3 ? m[1].split('').map((x) => x + x).join('') : m[1]
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16))
  return 0.299 * r + 0.587 * g + 0.114 * b < 140
}

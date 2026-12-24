'use client'
/**
 * Nikahflix — shared tokens & helpers.
 * Gaya "streaming": latar hitam, aksen merah, tipografi display condensed.
 */
import { Bebas_Neue } from 'next/font/google'
import type { SectionComponentProps } from '@/presentation/invitation/registry/section.registry'

// Display font condensed untuk logo — di-load di sini agar juga tersedia di editor & preview template
const bebasNeue = Bebas_Neue({ subsets: ['latin'], weight: ['400'], display: 'swap' })

export const NF_RED = '#E50914'
export const NF_BG = '#000000'
export const NF_SURFACE = '#141414'
export const NF_TEXT = '#FFFFFF'
export const NF_MUTED = '#A3A3A3'

export const NF_DISPLAY_FONT = `${bebasNeue.style.fontFamily}, Impact, "Arial Narrow", sans-serif`

export function getColors(props: SectionComponentProps['props']) {
  return {
    themeColor: (props.themeColor as string) || NF_RED,
    bgColor: (props.bgColor as string) || NF_BG,
    textColor: (props.textColor as string) || NF_TEXT,
  }
}

/** Ambil nama panggilan (kata pertama) */
export function nickname(fullName: string) {
  return fullName.trim().split(/\s+/)[0] ?? fullName
}

/** Selalu memakai zona waktu acara, bukan zona waktu HP tamu */
export function formatDateLong(iso: string, timeZone: string, locale = 'id-ID') {
  return new Date(iso).toLocaleDateString(locale, { day: '2-digit', month: 'long', year: 'numeric', timeZone })
}

export function formatTime(iso: string, timeZone: string) {
  return new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone })
}

export function NikahflixLogo({ text = 'NIKAHFLIX', color = NF_RED, className = '' }: { text?: string; color?: string; className?: string }) {
  return (
    <span
      className={`inline-block uppercase leading-none tracking-[0.04em] ${className}`}
      style={{
        fontFamily: NF_DISPLAY_FONT,
        color,
        textShadow: '0 2px 12px rgba(0,0,0,0.6)',
      }}
    >
      {text}
    </span>
  )
}

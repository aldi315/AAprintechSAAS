/**
 * Premium family — preset gaya untuk Premium 01–19.
 *
 * Semua tema Premium memakai komponen section yang sama; perbedaannya
 * (palet, font, gaya cover/mempelai/acara, ornamen) diatur di sini.
 * File ini murni data (tanpa next/font) agar aman diimpor oleh seed.
 */
import type { PremiumFontKey } from './fonts'
import { LUXURY_PRESETS } from '../luxury/presets'
import { ADAT_PRESETS } from '../adat/presets'
import { FLORAL_PRESETS } from '../floral/presets'
import { MINIMALIST_PRESETS } from '../minimalist/presets'
import { FACELESS_PRESETS } from '../faceless/presets'
import { WATERCOLOR_PRESETS } from '../watercolor/presets'
import { ENGAGEMENT_PRESETS } from '../engagement/presets'
import { EVENT_PRESETS } from '../event/presets'
import { STANDAR_PRESETS } from '../standar/presets'
import { ACARA_PRESETS } from '../acara/presets'

export type CoverStyle = 'gradient' | 'dark' | 'circle' | 'framed' | 'editorial' | 'floral' | 'art'
export type CoupleStyle = 'card' | 'split' | 'arch' | 'text'
export type EventStyle = 'card' | 'side'
export type Ornament = 'leaf' | 'floral' | 'none'

/** Gambar lukisan latar (tema Luxury) — URL penuh */
export interface PresetArt {
  cover: string          // latar layar pembuka
  section: string        // latar section umum
  alt?: string           // latar section selang-seling (galeri, kutipan)
  closing?: string       // latar penutup
  tint: string           // lapisan warna di atas lukisan section (#RRGGBBAA)
  coverTint?: string     // lapisan warna di atas lukisan cover
  coverText: string      // warna teks cover
  card: string           // latar kartu tamu di cover
  cardText: string       // warna teks kartu tamu
  namesColor: string     // warna nama mempelai di cover
  guestColor: string     // warna nama tamu di kartu cover
  labelColor?: string    // warna judul kecil panjang di cover (default: primary)
  closingTint?: string   // lapisan warna di atas latar penutup
  closingNames?: string  // warna nama di penutup & footer (default: primary)
  navColor?: string      // warna menu bawah bila primary terlalu terang di atas putih
  coverDecor?: CoverDecor[] // hiasan PNG/SVG di cover
  coverEmblem?: { src: string; width?: string } // emblem di atas judul cover (mis. gunungan wayang)
  coupleArt?: { src: string; width?: string } // ilustrasi pasangan di section mempelai (gaya 'text' / tanpa foto)
}

/** Posisi hiasan cover; 'fill' membentang memenuhi layar (mis. bingkai motif) */
export interface CoverDecor {
  src: string
  at: 'top' | 'bottom' | 'center' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'fill'
  width?: string
  opacity?: number
  bleed?: boolean // hiasan sudut sebagian keluar layar
}

export interface PremiumPreset {
  id: string
  name: string
  fonts: {
    eyebrow: PremiumFontKey // judul kecil di atas judul section ("Our Moment")
    title: PremiumFontKey   // judul section ("Wedding Gallery")
    names: PremiumFontKey   // nama mempelai
    body: PremiumFontKey
  }
  colors: {
    bg: string        // latar section utama
    alt: string       // latar section selang-seling
    surface: string   // kartu
    primary: string   // aksen: eyebrow, garis, tombol
    onPrimary: string // teks di atas tombol aksen
    heading: string   // judul section
    text: string
    dark: string      // section ucapan, hadiah & footer
    darkText: string
    overlay: string   // warna lapisan foto cover
    frame?: string    // bingkai halaman (opsional)
    button?: string   // latar tombol bila beda dari aksen
    onButton?: string // teks tombol
  }
  art?: PresetArt
  cover: CoverStyle
  couple: CoupleStyle
  event: EventStyle
  ornament: Ornament
  radius: number          // radius kartu (px)
  buttonRadius: number    // radius tombol (px), 999 = pil
  uppercaseNames?: boolean
  titleWeight?: number
}

const base = {
  radius: 6,
  buttonRadius: 3,
  titleWeight: 600,
}

export const PREMIUM_PRESETS: Record<string, PremiumPreset> = {
  'premium-01': {
    ...base, id: 'premium-01', name: 'Premium 01 — Krem Emas',
    fonts: { eyebrow: 'elsie', title: 'elsieSwash', names: 'elsie', body: 'nunito' },
    colors: { bg: '#FDF6EE', alt: '#FDF6EE', surface: '#FFFFFF', primary: '#C89556', onPrimary: '#FFFFFF', heading: '#54595F', text: '#3F3A36', dark: '#2E2D3B', darkText: '#FFFFFF', overlay: '#7A4A1C' },
    cover: 'gradient', couple: 'card', event: 'card', ornament: 'leaf', uppercaseNames: true, titleWeight: 900,
  },
  'premium-02': {
    ...base, id: 'premium-02', name: 'Premium 02 — Jingga Hangat',
    fonts: { eyebrow: 'imperial', title: 'messiri', names: 'imperial', body: 'raleway' },
    colors: { bg: '#FAFAFA', alt: '#F6F6F6', surface: '#FFFFFF', primary: '#FFAF45', onPrimary: '#FFFFFF', heading: '#54595F', text: '#423F3F', dark: '#2E2F3A', darkText: '#FFFFFF', overlay: '#3B2A1A', frame: '#FFC470' },
    cover: 'gradient', couple: 'split', event: 'side', ornament: 'none', titleWeight: 500,
  },
  'premium-03': {
    ...base, id: 'premium-03', name: 'Premium 03 — Malam Emas',
    fonts: { eyebrow: 'cormorant', title: 'cormorantUpright', names: 'cormorantUpright', body: 'robotoCondensed' },
    colors: { bg: '#212529', alt: '#1A1B1D', surface: '#1A1B1D', primary: '#E0BA47', onPrimary: '#141414', heading: '#FFFFFF', text: '#E6E6E6', dark: '#0D0E0F', darkText: '#FFFFFF', overlay: '#000000' },
    cover: 'dark', couple: 'split', event: 'card', ornament: 'none', radius: 0, buttonRadius: 0, uppercaseNames: true, titleWeight: 500,
  },
  'premium-04': {
    ...base, id: 'premium-04', name: 'Premium 04 — Hijau Tosca',
    fonts: { eyebrow: 'cormorantGaramond', title: 'cormorantGaramond', names: 'cormorantGaramond', body: 'josefin' },
    colors: { bg: '#EAF6F7', alt: '#FFFFF0', surface: '#FFFFFF', primary: '#5EA6A0', onPrimary: '#FFFFFF', heading: '#2F5F5B', text: '#54595F', dark: '#5EA6A0', darkText: '#FFFFFF', overlay: '#5EA6A0' },
    cover: 'circle', couple: 'card', event: 'card', ornament: 'leaf', radius: 18, buttonRadius: 999, titleWeight: 600,
  },
  'premium-05': {
    ...base, id: 'premium-05', name: 'Premium 05 — Magenta Bali',
    fonts: { eyebrow: 'cormorant', title: 'oleo', names: 'oleo', body: 'inriaSerif' },
    colors: { bg: '#FFF9FA', alt: '#FFE1F1', surface: '#FFFFFF', primary: '#A7045B', onPrimary: '#FFFFFF', heading: '#A7045B', text: '#54595F', dark: '#610034', darkText: '#FFFFFF', overlay: '#610034' },
    cover: 'framed', couple: 'card', event: 'card', ornament: 'floral', radius: 14, titleWeight: 400,
  },
  'premium-06': {
    ...base, id: 'premium-06', name: 'Premium 06 — Coklat Karamel',
    fonts: { eyebrow: 'imperial', title: 'italiana', names: 'italiana', body: 'lora' },
    colors: { bg: '#F1C69C', alt: '#FFFFFF', surface: '#AF7743', primary: '#AF7743', onPrimary: '#FFFFFF', heading: '#7A4E26', text: '#303030', dark: '#1A1B1D', darkText: '#FFFFFF', overlay: '#5C3A1C' },
    cover: 'circle', couple: 'split', event: 'card', ornament: 'none', radius: 16, buttonRadius: 999, titleWeight: 400,
  },
  'premium-07': {
    ...base, id: 'premium-07', name: 'Premium 07 — Plum Merah Muda',
    fonts: { eyebrow: 'imperial', title: 'lora', names: 'abhaya', body: 'lora' },
    colors: { bg: '#FFE8FF', alt: '#FAFAFA', surface: '#520152', primary: '#E6A8C5', onPrimary: '#520152', heading: '#520152', text: '#333333', dark: '#520152', darkText: '#FFFFFF', overlay: '#520152' },
    cover: 'gradient', couple: 'split', event: 'card', ornament: 'none', radius: 14, buttonRadius: 999, titleWeight: 600,
  },
  'premium-08': {
    ...base, id: 'premium-08', name: 'Premium 08 — Editorial Merah',
    fonts: { eyebrow: 'poltawski', title: 'poltawski', names: 'poltawski', body: 'poltawski' },
    colors: { bg: '#E9E9E9', alt: '#F5F5F5', surface: '#FFFFFF', primary: '#D50E11', onPrimary: '#FFFFFF', heading: '#1D1D1D', text: '#303030', dark: '#520001', darkText: '#FFFFFF', overlay: '#1D1D1D' },
    cover: 'editorial', couple: 'arch', event: 'card', ornament: 'none', radius: 0, buttonRadius: 0, uppercaseNames: true, titleWeight: 700,
  },
  'premium-09': {
    ...base, id: 'premium-09', name: 'Premium 09 — Monokrom Emas',
    fonts: { eyebrow: 'cormorantGaramond', title: 'playfair', names: 'playfair', body: 'robotoCondensed' },
    colors: { bg: '#FFFFFF', alt: '#ECECEC', surface: '#FFFFFF', primary: '#E0BA47', onPrimary: '#242424', heading: '#5C5C5C', text: '#5C5C5C', dark: '#242424', darkText: '#FFFFFF', overlay: '#000000' },
    cover: 'dark', couple: 'card', event: 'card', ornament: 'none', radius: 2, buttonRadius: 2, titleWeight: 700,
  },
  'premium-10': {
    ...base, id: 'premium-10', name: 'Premium 10 — Malam Biru',
    fonts: { eyebrow: 'greatVibes', title: 'bodoni', names: 'bodoni', body: 'inriaSerif' },
    colors: { bg: '#0F0B3A', alt: '#17124A', surface: '#1C1757', primary: '#FFBF77', onPrimary: '#0F0B3A', heading: '#FFFFFF', text: '#E8E6F5', dark: '#0A0729', darkText: '#FFFFFF', overlay: '#0F0B3A' },
    cover: 'dark', couple: 'arch', event: 'card', ornament: 'none', radius: 14, buttonRadius: 999, titleWeight: 400,
  },
  'premium-11': {
    ...base, id: 'premium-11', name: 'Premium 11 — Raspberry',
    fonts: { eyebrow: 'messiri', title: 'messiri', names: 'messiri', body: 'nunitoSans' },
    colors: { bg: '#FFFFFF', alt: '#FFF0F5', surface: '#FFFFFF', primary: '#B93160', onPrimary: '#FFFFFF', heading: '#B93160', text: '#3F3737', dark: '#640E2C', darkText: '#FFFFFF', overlay: '#640E2C' },
    cover: 'gradient', couple: 'card', event: 'card', ornament: 'floral', radius: 12, buttonRadius: 999, titleWeight: 600,
  },
  'premium-12': {
    ...base, id: 'premium-12', name: 'Premium 12 — Navy Jingga',
    fonts: { eyebrow: 'fleur', title: 'fleur', names: 'fleur', body: 'nunito' },
    colors: { bg: '#161F4D', alt: '#1C275F', surface: '#25316D', primary: '#EBA01B', onPrimary: '#161F4D', heading: '#EBA01B', text: '#FFFFFF', dark: '#0F1638', darkText: '#FFFFFF', overlay: '#161F4D' },
    cover: 'dark', couple: 'arch', event: 'card', ornament: 'none', radius: 16, buttonRadius: 999, titleWeight: 400,
  },
  'premium-13': {
    ...base, id: 'premium-13', name: 'Premium 13 — Coklat Kopi',
    fonts: { eyebrow: 'cormorant', title: 'playfair', names: 'playfair', body: 'robotoCondensed' },
    colors: { bg: '#755D4C', alt: '#634C3C', surface: '#574234', primary: '#C0976C', onPrimary: '#FFFFFF', heading: '#FFFFFF', text: '#F1ECE6', dark: '#3F3126', darkText: '#FFFFFF', overlay: '#3F3126' },
    cover: 'dark', couple: 'split', event: 'card', ornament: 'none', radius: 4, buttonRadius: 4, titleWeight: 600,
  },
  'premium-14': {
    ...base, id: 'premium-14', name: 'Premium 14 — Ungu Merah Muda',
    fonts: { eyebrow: 'greatVibes', title: 'greatVibes', names: 'greatVibes', body: 'questrial' },
    colors: { bg: '#FCEAFC', alt: '#FFFFFF', surface: '#5D416F', primary: '#F197B7', onPrimary: '#FFFFFF', heading: '#5D416F', text: '#5D416F', dark: '#5D416F', darkText: '#FFFFFF', overlay: '#4C335C' },
    cover: 'dark', couple: 'split', event: 'card', ornament: 'floral', radius: 16, buttonRadius: 999, titleWeight: 400,
  },
  'premium-15': {
    ...base, id: 'premium-15', name: 'Premium 15 — Hitam Putih Klasik',
    fonts: { eyebrow: 'abril', title: 'oldStandard', names: 'oldStandard', body: 'robotoCondensed' },
    colors: { bg: '#FFFFFF', alt: '#F0F0F0', surface: '#F0F0F0', primary: '#2B2B2B', onPrimary: '#FFFFFF', heading: '#54595F', text: '#292929', dark: '#000000', darkText: '#FFFFFF', overlay: '#000000' },
    cover: 'dark', couple: 'split', event: 'card', ornament: 'none', radius: 0, buttonRadius: 0, uppercaseNames: true, titleWeight: 400,
  },
  'premium-16': {
    ...base, id: 'premium-16', name: 'Premium 16 — Biru Navy Putih',
    fonts: { eyebrow: 'kaushan', title: 'greyQo', names: 'greyQo', body: 'times' },
    colors: { bg: '#FFFFFF', alt: '#F0F4F9', surface: '#F0F4F9', primary: '#16365E', onPrimary: '#FFFFFF', heading: '#16365E', text: '#16365E', dark: '#16365E', darkText: '#FFFFFF', overlay: '#16365E' },
    cover: 'floral', couple: 'split', event: 'side', ornament: 'floral', radius: 10, titleWeight: 400,
  },
  'premium-17': {
    ...base, id: 'premium-17', name: 'Premium 17 — Hijau Daun',
    fonts: { eyebrow: 'barlow', title: 'cormorantUpright', names: 'cormorantUpright', body: 'barlow' },
    colors: { bg: '#FFFFFF', alt: '#CBF2CD', surface: '#FFFFFF', primary: '#045323', onPrimary: '#FFFFFF', heading: '#045323', text: '#1A1A1A', dark: '#00240E', darkText: '#CBF2CD', overlay: '#00240E' },
    cover: 'floral', couple: 'split', event: 'card', ornament: 'leaf', radius: 8, buttonRadius: 2, uppercaseNames: true, titleWeight: 500,
  },
  'premium-18': {
    ...base, id: 'premium-18', name: 'Premium 18 — Biru Royal',
    fonts: { eyebrow: 'inriaSerif', title: 'inriaSerif', names: 'inriaSerif', body: 'raleway' },
    colors: { bg: '#F8F8F8', alt: '#FFFFFF', surface: '#FFFFFF', primary: '#283EA2', onPrimary: '#FFFFFF', heading: '#283EA2', text: '#54595F', dark: '#283EA2', darkText: '#FFFFFF', overlay: '#1F3288' },
    cover: 'dark', couple: 'card', event: 'card', ornament: 'none', radius: 10, buttonRadius: 4, uppercaseNames: true, titleWeight: 700,
  },
  'premium-19': {
    ...base, id: 'premium-19', name: 'Premium 19 — Bunga Biru Emas',
    fonts: { eyebrow: 'raleway', title: 'raleway', names: 'raleway', body: 'raleway' },
    colors: { bg: '#FFFFFF', alt: '#F4F7FB', surface: '#FFFFFF', primary: '#C89556', onPrimary: '#FFFFFF', heading: '#3E5F8A', text: '#4A4A4A', dark: '#2F4560', darkText: '#FFFFFF', overlay: '#3E5F8A' },
    cover: 'floral', couple: 'card', event: 'card', ornament: 'floral', radius: 8, uppercaseNames: true, titleWeight: 500,
  },
}

export const PREMIUM_PRESET_IDS = Object.keys(PREMIUM_PRESETS)

export function getPreset(id: unknown): PremiumPreset {
  return PREMIUM_PRESETS[String(id)] ?? LUXURY_PRESETS[String(id)] ?? ADAT_PRESETS[String(id)] ?? FLORAL_PRESETS[String(id)] ?? MINIMALIST_PRESETS[String(id)] ?? FACELESS_PRESETS[String(id)] ?? WATERCOLOR_PRESETS[String(id)] ?? ENGAGEMENT_PRESETS[String(id)] ?? EVENT_PRESETS[String(id)] ?? STANDAR_PRESETS[String(id)] ?? ACARA_PRESETS[String(id)] ?? PREMIUM_PRESETS['premium-01']
}

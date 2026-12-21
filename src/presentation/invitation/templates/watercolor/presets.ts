/**
 * Tema Watercolor 01–04 & Elegant 01 (grup "Tema Lainnya" di katalog aaprintech).
 *
 * Memakai komponen section Premium (`*_premium`) dengan cover 'art': latar cat air
 * dengan hiasan daun/bunga di sudut. Gambar diambil langsung dari aaprintech.com.
 * File ini murni data (tanpa next/font) agar aman diimpor oleh seed.
 */
import type { PremiumPreset, PresetArt } from '../premium/presets'

const U = (path: string) => `https://aaprintech.com/wp-content/uploads/2025/10/${path}`

const base = {
  radius: 10,
  buttonRadius: 6,
  titleWeight: 400,
  ornament: 'none' as const,
  cover: 'art' as const,
  event: 'card' as const,
  couple: 'arch' as const,
}

type Def = Omit<PremiumPreset, keyof typeof base | 'art'> & Partial<typeof base> & { art: PresetArt }

const def = (p: Def): PremiumPreset => ({ ...base, ...p })

export const WATERCOLOR_PRESETS: Record<string, PremiumPreset> = {
  'watercolor-01': def({
    id: 'watercolor-01', name: 'Watercolor 01 — Burgundy',
    fonts: { eyebrow: 'montserrat', title: 'inriaSerif', names: 'greatVibes', body: 'inriaSerif' },
    colors: { bg: '#FFFFFF', alt: '#FBF1F3', surface: '#FFFFFF', primary: '#A72F55', onPrimary: '#FFFFFF', heading: '#91294A', text: '#4A3A3A', dark: '#91294A', darkText: '#FFFFFF', overlay: '#91294A' },
    art: {
      cover: U('LUXEE-06-01.jpg'), section: U('LUXEE-06-01.jpg'), closing: U('LUXEE-06-01.jpg'),
      tint: '#FFFFFFD9', coverTint: '#FFFFFF59', coverText: '#91294A', card: '#FFFFFFE6', cardText: '#4A3A3A', namesColor: '#A72F55', guestColor: '#A72F55',
      coverDecor: [
        { src: U('LUXEE-06-02.png'), at: 'top-right', width: '62%' },
        { src: U('LUXEE-06-03.png'), at: 'bottom-left', width: '55%' },
      ],
    },
  }),
  'watercolor-02': def({
    id: 'watercolor-02', name: 'Watercolor 02 — Daun Cokelat',
    fonts: { eyebrow: 'playfair', title: 'playfair', names: 'greatVibes', body: 'inriaSerif' },
    colors: { bg: '#FFFBF6', alt: '#F6EEE4', surface: '#FFFFFF', primary: '#7F5D47', onPrimary: '#FFFFFF', heading: '#7F5D47', text: '#2A2A2A', dark: '#7F5D47', darkText: '#FFFFFF', overlay: '#7F5D47' },
    art: {
      cover: U('LUXEE-02-02.jpg'), section: U('LUXEE-02-01.jpg'), closing: U('LUXEE-02-02.jpg'),
      tint: '#FFFBF6CC', coverTint: '#FFFBF633', coverText: '#7F5D47', card: '#FFFFFFE6', cardText: '#2A2A2A', namesColor: '#7F5D47', guestColor: '#A67C5C',
      coverDecor: [
        { src: U('LUXEE-06-02.png'), at: 'top-right', width: '58%' },
        { src: U('LUXEE-06-02.png'), at: 'bottom-left', width: '50%', opacity: 0.9 },
      ],
    },
  }),
  'watercolor-03': def({
    id: 'watercolor-03', name: 'Watercolor 03 — Hijau Daun',
    fonts: { eyebrow: 'nunitoSans', title: 'alegreya', names: 'alegreya', body: 'nunitoSans' },
    colors: { bg: '#FFFFFF', alt: '#F1F3EF', surface: '#FFFFFF', primary: '#3B4633', onPrimary: '#FFFFFF', heading: '#3B4633', text: '#3B4633', dark: '#3B4633', darkText: '#FFFFFF', overlay: '#3B4633' },
    uppercaseNames: true,
    art: {
      cover: U('01-1-1-1.jpg'), section: U('01-1-1-1.jpg'), closing: U('8.png'),
      tint: '#FFFFFFCC', coverText: '#3B4633', card: '#FFFFFFD9', cardText: '#3B4633', namesColor: '#3B4633', guestColor: '#CC965A',
      coverDecor: [
        { src: U('LUXEE-04-01.png'), at: 'top-right', width: '75%' },
        { src: U('LUXEE-04-01.png'), at: 'bottom-left', width: '60%', opacity: 0.8 },
      ],
    },
  }),
  'watercolor-04': def({
    id: 'watercolor-04', name: 'Watercolor 04 — Tulip',
    fonts: { eyebrow: 'playfair', title: 'dmSerif', names: 'greatVibes', body: 'inriaSerif' },
    colors: { bg: '#FCF8F7', alt: '#F6EDEA', surface: '#FFFFFF', primary: '#56714E', onPrimary: '#FFFFFF', heading: '#765D4E', text: '#4A3F38', dark: '#56714E', darkText: '#FFFFFF', overlay: '#56714E' },
    art: {
      cover: U('INVEE-01-04.jpg'), section: U('INVEE-01-01.jpg'), alt: U('INVEE-01-02.jpg'), closing: U('INVEE-01-04.jpg'),
      tint: '#FCF8F7B3', coverText: '#765D4E', card: '#FFFFFFF2', cardText: '#4A3F38', namesColor: '#56714E', guestColor: '#F66B75',
    },
  }),
  'elegant-01': def({
    id: 'elegant-01', name: 'Elegant 01 — Maroon Arch',
    fonts: { eyebrow: 'times', title: 'times', names: 'greatVibes', body: 'inriaSerif' },
    colors: { bg: '#FFFFFF', alt: '#FBF2F4', surface: '#FFFFFF', primary: '#7B1633', onPrimary: '#FFFFFF', heading: '#7B1633', text: '#1F1F1F', dark: '#7B1633', darkText: '#FFFFFF', overlay: '#7B1633', button: '#B92761', onButton: '#FFFFFF' },
    art: {
      cover: U('LUXEE-09-02.png'), section: '', closing: U('LUXEE-09-02.png'),
      tint: '#00000000', coverTint: '#7B163380', coverText: '#FFFFFF', card: '#FFFFFF', cardText: '#1F1F1F', namesColor: '#FFAF6F', guestColor: '#7B1633',
      coverDecor: [{ src: U('LUXEE-09-01.png'), at: 'top', width: '100%' }],
    },
  }),
}

export const WATERCOLOR_PRESET_IDS = Object.keys(WATERCOLOR_PRESETS)

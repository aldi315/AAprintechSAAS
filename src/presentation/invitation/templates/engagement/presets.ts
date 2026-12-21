/**
 * Tema Engagement 01–04 & Anniversary 01–02 (grup "Tema Lainnya" di katalog aaprintech).
 *
 * Acara pasangan (lamaran & ulang tahun pernikahan) — memakai data dua nama yang
 * sama dengan undangan pernikahan dan komponen section Premium (`*_premium`)
 * dengan cover 'art'. Gambar diambil langsung dari aaprintech.com.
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

export const ENGAGEMENT_PRESETS: Record<string, PremiumPreset> = {
  'engagement-01': def({
    id: 'engagement-01', name: 'Engagement 01 — Monokrom',
    fonts: { eyebrow: 'inriaSerif', title: 'bodoni', names: 'bodoni', body: 'inriaSerif' },
    colors: { bg: '#FFFFFF', alt: '#ECECEC', surface: '#FFFFFF', primary: '#535353', onPrimary: '#FFFFFF', heading: '#2A2A2A', text: '#535353', dark: '#2A2A2A', darkText: '#FFFFFF', overlay: '#2A2A2A' },
    uppercaseNames: true,
    art: {
      cover: U('01-4-1-565x1024.webp'), section: '', closing: U('03-1-2-565x1024.webp'),
      tint: '#00000000', coverTint: '#2A2A2A99', coverText: '#FFFFFF', card: '#FFFFFF33', cardText: '#FFFFFF', namesColor: '#FFFFFF', guestColor: '#FFFFFF',
    },
  }),
  'engagement-02': def({
    id: 'engagement-02', name: 'Engagement 02 — Cincin Cokelat',
    fonts: { eyebrow: 'poppins', title: 'inriaSerif', names: 'imperial', body: 'poppins' },
    colors: { bg: '#FFFFFF', alt: '#F7EFE9', surface: '#FFFFFF', primary: '#49322A', onPrimary: '#FFFFFF', heading: '#49322A', text: '#333333', dark: '#49322A', darkText: '#ECCAB0', overlay: '#49322A' },
    art: {
      cover: U('pexels-caio-56926.jpg'), section: '', closing: U('pexels-caio-56926.jpg'),
      tint: '#00000000', coverTint: '#49322AB3', coverText: '#FFFFFF', card: '#FFFFFF', cardText: '#333333', namesColor: '#ECCAB0', guestColor: '#C28D51',
      coverDecor: [{ src: U('PAPERCUT-01.svg'), at: 'bottom', width: '100%' }],
    },
  }),
  'engagement-03': def({
    id: 'engagement-03', name: 'Engagement 03 — Mint',
    fonts: { eyebrow: 'poppins', title: 'cormorantGaramond', names: 'cormorantGaramond', body: 'poppins' },
    colors: { bg: '#FFFFFF', alt: '#DDF8F2', surface: '#FFFFFF', primary: '#418881', onPrimary: '#FFFFFF', heading: '#418881', text: '#2A2A2A', dark: '#418881', darkText: '#FFFFFF', overlay: '#418881' },
    uppercaseNames: true,
    titleWeight: 600,
    art: {
      cover: U('Minimalist-1-scaled-1.jpg'), section: U('Minimalist-1-scaled-1.jpg'), closing: U('pexels-willy-wft-9915162.jpg'),
      tint: '#FFFFFFD9', coverText: '#418881', card: '#FFFFFFE6', cardText: '#2A2A2A', namesColor: '#418881', guestColor: '#4BA08D',
      coverDecor: [
        { src: U('02-7.png'), at: 'top-right', width: '55%' },
        { src: U('01-5-1.png'), at: 'bottom-left', width: '45%' },
      ],
    },
  }),
  'engagement-04': def({
    id: 'engagement-04', name: 'Engagement 04 — Boho',
    fonts: { eyebrow: 'poppins', title: 'cormorantGaramond', names: 'greatVibes', body: 'poppins' },
    colors: { bg: '#FFF5EA', alt: '#F6E7D6', surface: '#FFFFFF', primary: '#A27349', onPrimary: '#FFFFFF', heading: '#996538', text: '#4A3A2C', dark: '#996538', darkText: '#FFFFFF', overlay: '#996538' },
    art: {
      cover: U('pexels-sultan-basmallah-10678782.jpg'), section: '', closing: U('pexels-sultan-basmallah-10678782.jpg'),
      tint: '#00000000', coverTint: '#A27349B3', coverText: '#FFFFFF', card: '#FFF5EA', cardText: '#4A3A2C', namesColor: '#FFFFFF', guestColor: '#A27349',
      coverDecor: [{ src: U('02-8.png'), at: 'bottom-right', width: '60%' }],
    },
  }),
  'anniversary-01': def({
    id: 'anniversary-01', name: 'Anniversary 01 — Maroon',
    fonts: { eyebrow: 'montserrat', title: 'inriaSerif', names: 'imperial', body: 'poppins' },
    colors: { bg: '#FFF9ED', alt: '#F7EBD8', surface: '#FFFFFF', primary: '#812626', onPrimary: '#FFFFFF', heading: '#49322A', text: '#2A2A2A', dark: '#812626', darkText: '#FCCF7F', overlay: '#49322A' },
    art: {
      cover: U('Anniversary-1-9x16-1-scaled-1.webp'), section: '', closing: U('pexels-caio-56926.jpg'),
      tint: '#00000000', coverTint: '#812626A6', coverText: '#FFFFFF', card: '#FFF9ED', cardText: '#2A2A2A', namesColor: '#FCCF7F', guestColor: '#812626',
      coverDecor: [{ src: U('03-2-1.webp'), at: 'top-right', width: '40%' }],
    },
  }),
  'anniversary-02': def({
    id: 'anniversary-02', name: 'Anniversary 02 — Biru Langit',
    fonts: { eyebrow: 'inriaSerif', title: 'anticDidone', names: 'anticDidone', body: 'inriaSerif' },
    colors: { bg: '#FFFFFF', alt: '#EEF3F6', surface: '#FFFFFF', primary: '#426579', onPrimary: '#FFFFFF', heading: '#1F1F1F', text: '#242424', dark: '#426579', darkText: '#FFFFFF', overlay: '#426579' },
    uppercaseNames: true,
    art: {
      cover: U('pexels-mann-quang-3754789.jpg'), section: '', closing: U('5-1.png'),
      tint: '#00000000', coverTint: '#426579A6', coverText: '#FFFFFF', card: '#F1F1F1E3', cardText: '#242424', namesColor: '#FFFFFF', guestColor: '#426579',
    },
  }),
}

export const ENGAGEMENT_PRESET_IDS = Object.keys(ENGAGEMENT_PRESETS)

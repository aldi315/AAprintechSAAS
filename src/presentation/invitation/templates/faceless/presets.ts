/**
 * Tema Tanpa Foto / Faceless — preset untuk Faceless 01–05.
 *
 * Memakai komponen section Premium (`*_premium`) dengan cover 'art' dan gaya
 * mempelai 'text' (tanpa foto; diganti ilustrasi pasangan). Galeri dimatikan di
 * schema. Gambar diambil langsung dari aaprintech.com. File ini murni data
 * (tanpa next/font) agar aman diimpor oleh seed.
 */
import type { PremiumPreset, PresetArt } from '../premium/presets'

const U = (path: string) => `https://aaprintech.com/wp-content/uploads/${path}`

const base = {
  radius: 10,
  buttonRadius: 6,
  titleWeight: 400,
  ornament: 'none' as const,
  cover: 'art' as const,
  event: 'card' as const,
  couple: 'text' as const,
}

type Def = Omit<PremiumPreset, keyof typeof base | 'art'> & Partial<typeof base> & { art: PresetArt }

const def = (p: Def): PremiumPreset => ({ ...base, ...p })

export const FACELESS_PRESETS: Record<string, PremiumPreset> = {
  'faceless-01': def({
    id: 'faceless-01', name: 'Faceless 01 — Cokelat Syar\'i',
    fonts: { eyebrow: 'cormorant', title: 'bodoni', names: 'bodoni', body: 'inriaSerif' },
    colors: { bg: '#FFF3E6', alt: '#F5E3CF', surface: '#FFFFFF', primary: '#502901', onPrimary: '#FFFFFF', heading: '#502901', text: '#423F3F', dark: '#271406', darkText: '#E7C8A8', overlay: '#271406' },
    art: {
      cover: U('2025/03/BG_WDP_09-02.jpg'), section: U('2025/03/BG_WDP_09.jpg'), closing: U('2025/03/BG_WDP_09-02.jpg'),
      tint: '#FFF3E6E6', coverTint: '#271406A6', coverText: '#E7C8A8', card: '#FFF3E6', cardText: '#502901', namesColor: '#FFFFFF', guestColor: '#502901',
      coverEmblem: { src: U('2025/01/WDP_Wedding_Syari_01.png'), width: '170px' },
      coupleArt: { src: U('2025/01/WDP_PasFoto_Wedding.png'), width: '240px' },
    },
  }),
  'faceless-02': def({
    id: 'faceless-02', name: 'Faceless 02 — Ungu Floral',
    fonts: { eyebrow: 'cormorantUpright', title: 'messiri', names: 'cormorant', body: 'inriaSerif' },
    colors: { bg: '#FBF7FF', alt: '#F1E6F7', surface: '#FFFFFF', primary: '#702B8D', onPrimary: '#FFFFFF', heading: '#702B8D', text: '#2A2A2A', dark: '#702B8D', darkText: '#FFFFFF', overlay: '#702B8D' },
    art: {
      cover: U('2025/03/BG-FLORAL-WDP-08.jpg'), section: U('2025/03/BG-FLORAL-WDP-08.jpg'), closing: U('2025/03/BG-FLORAL-WDP-08.jpg'),
      tint: '#FBF7FFE0', coverTint: '#FFFFFF8C', coverText: '#702B8D', card: '#FFFFFFD9', cardText: '#2A2A2A', namesColor: '#702B8D', guestColor: '#702B8D',
      coverEmblem: { src: U('2024/12/WDP-08-FACELESS.png'), width: '170px' },
      coverDecor: [{ src: U('2024/12/BG-FLORAL-03.png'), at: 'bottom-right', width: '70%', bleed: true }],
      coupleArt: { src: U('2024/12/WDP-08-FACELESS.png'), width: '220px' },
    },
  }),
  'faceless-03': def({
    id: 'faceless-03', name: 'Faceless 03 — Merah Hitam',
    fonts: { eyebrow: 'poppins', title: 'messiri', names: 'messiri', body: 'poppins' },
    colors: { bg: '#181818', alt: '#202020', surface: '#242424', primary: '#E95A6F', onPrimary: '#FFFFFF', heading: '#FFFFFF', text: '#F5F5F5', dark: '#0E0E0E', darkText: '#FFFFFF', overlay: '#0E0E0E' },
    uppercaseNames: true,
    art: {
      cover: U('2025/03/WDP10_BG_-4.webp'), section: U('2025/03/WDP10_BG_-5.webp'), closing: U('2025/03/WDP10_BG_-3.webp'),
      tint: '#181818D9', coverTint: '#00000059', coverText: '#FFFFFF', card: '#181818CC', cardText: '#F5F5F5', namesColor: '#FFFFFF', guestColor: '#E95A6F',
    },
  }),
  'faceless-04': def({
    id: 'faceless-04', name: 'Faceless 04 — Pink Love',
    fonts: { eyebrow: 'inriaSerif', title: 'inriaSerif', names: 'greatVibes', body: 'inriaSerif' },
    colors: { bg: '#FFF3F0', alt: '#F7E4DF', surface: '#FFFFFF', primary: '#D16D6D', onPrimary: '#FFFFFF', heading: '#47291A', text: '#5F3E24', dark: '#D16D6D', darkText: '#FFFFFF', overlay: '#47291A' },
    art: {
      cover: U('2025/03/1.jpg'), section: U('2025/03/1.jpg'), closing: U('2025/03/1.jpg'),
      tint: '#FFF3F0D9', coverTint: '#FFF3F099', coverText: '#47291A', card: '#FFFFFF', cardText: '#5F3E24', namesColor: '#D16D6D', guestColor: '#D16D6D',
      coverEmblem: { src: U('2025/01/WeddingPress-Avatar-4-1.webp'), width: '190px' },
      coupleArt: { src: U('2025/01/WeddingPress-Avatar-4-1.webp'), width: '220px' },
    },
  }),
  'faceless-05': def({
    id: 'faceless-05', name: 'Faceless 05 — Hitam Elegan',
    fonts: { eyebrow: 'italiana', title: 'italiana', names: 'imperial', body: 'lora' },
    colors: { bg: '#FFFFFF', alt: '#F4F4F4', surface: '#FFFFFF', primary: '#303030', onPrimary: '#FFFFFF', heading: '#000000', text: '#303030', dark: '#000000', darkText: '#FFFFFF', overlay: '#000000' },
    art: {
      cover: U('2025/03/pexels-photo-265730.webp'), section: '', closing: U('2025/03/pexels-photo-265730.webp'),
      tint: '#00000000', coverTint: '#000000B3', coverText: '#FFFFFF', card: '#FFFFFF', cardText: '#303030', namesColor: '#E0BA47', guestColor: '#000000',
      coupleArt: { src: U('2025/09/WhatsApp-Image-2025-09-25-at-14.34.11.png'), width: '200px' },
    },
  }),
}

export const FACELESS_PRESET_IDS = Object.keys(FACELESS_PRESETS)

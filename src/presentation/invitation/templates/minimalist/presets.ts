/**
 * Tema Minimalist — preset untuk Minimalist 01–10.
 *
 * Seperti Luxury, Adat & Floral, tema Minimalist memakai komponen section
 * Premium (`*_premium`) dengan gaya cover 'art': foto latar sederhana dengan
 * lapisan warna, tipografi bersih. Gambar diambil langsung dari aaprintech.com.
 * File ini murni data (tanpa next/font) agar aman diimpor oleh seed.
 */
import type { PremiumPreset, PresetArt } from '../premium/presets'

const U = (path: string) => `https://aaprintech.com/wp-content/uploads/2025/10/${path}`

const base = {
  radius: 4,
  buttonRadius: 2,
  titleWeight: 400,
  ornament: 'none' as const,
  cover: 'art' as const,
  event: 'card' as const,
  couple: 'arch' as const,
}

type Def = Omit<PremiumPreset, keyof typeof base | 'art'> & Partial<typeof base> & { art: PresetArt }

const def = (p: Def): PremiumPreset => ({ ...base, ...p })

export const MINIMALIST_PRESETS: Record<string, PremiumPreset> = {
  'minimalist-01': def({
    id: 'minimalist-01', name: 'Minimalist 01 — Putih Hitam',
    fonts: { eyebrow: 'poppins', title: 'dmSerif', names: 'dmSerif', body: 'poppins' },
    colors: { bg: '#FFFFFF', alt: '#F5F5F5', surface: '#FFFFFF', primary: '#222222', onPrimary: '#FFFFFF', heading: '#000000', text: '#5F5F5F', dark: '#222222', darkText: '#FFFFFF', overlay: '#222222' },
    art: {
      cover: '', section: '', closing: U('Rectangle-14.png'), tint: '#00000000', coverText: '#222222', card: '#00000000', cardText: '#222222', namesColor: '#000000', guestColor: '#000000',
      coverEmblem: { src: U('Rectangle-1.png'), width: '190px' },
    },
  }),
  'minimalist-02': def({
    id: 'minimalist-02', name: 'Minimalist 02 — Lampion Merah',
    fonts: { eyebrow: 'tenorSans', title: 'tenorSans', names: 'bodoni', body: 'inriaSerif' },
    colors: { bg: '#161616', alt: '#1F1F1F', surface: '#222222', primary: '#FEC794', onPrimary: '#161616', heading: '#FFFFFF', text: '#E0E0E0', dark: '#0E0E0E', darkText: '#FFFFFF', overlay: '#0E0E0E', button: '#FFFFFF', onButton: '#161616' },
    art: {
      cover: U('pexels-tran-long-14930184.jpg'), section: '', closing: U('pexels-tran-long-14930184.jpg'),
      tint: '#00000000', coverTint: '#000000A6', coverText: '#FFFFFF', card: '#1A1A1A99', cardText: '#FFFFFF', namesColor: '#FFFFFF', guestColor: '#FEC794',
    },
  }),
  'minimalist-03': def({
    id: 'minimalist-03', name: 'Minimalist 03 — Genggam Tangan',
    fonts: { eyebrow: 'tenorSans', title: 'bodoni', names: 'bodoni', body: 'inriaSerif' },
    colors: { bg: '#FFFFFF', alt: '#EEEEEE', surface: '#FFFFFF', primary: '#1F1F1F', onPrimary: '#FFFFFF', heading: '#1F1F1F', text: '#333333', dark: '#1F1F1F', darkText: '#FFFFFF', overlay: '#1F1F1F' },
    uppercaseNames: true,
    art: {
      cover: U('pexels-tran-long-14839190.jpg'), section: '', closing: U('pexels-tran-long-14839202-2.jpg'),
      tint: '#00000000', coverTint: '#1F1F1F99', coverText: '#FFFFFF', card: '#FFFFFF1F', cardText: '#FFFFFF', namesColor: '#FFFFFF', guestColor: '#FFFFFF',
    },
  }),
  'minimalist-04': def({
    id: 'minimalist-04', name: 'Minimalist 04 — Bodoni Putih',
    fonts: { eyebrow: 'tenorSans', title: 'bodoni', names: 'bodoni', body: 'inriaSerif' },
    colors: { bg: '#FFFFFF', alt: '#E4E4E4', surface: '#FFFFFF', primary: '#272727', onPrimary: '#FFFFFF', heading: '#1F1F1F', text: '#272727', dark: '#272727', darkText: '#FFFFFF', overlay: '#272727' },
    art: {
      cover: U('pexels-tran-long-14839202-2.jpg'), section: '', closing: U('Rectangle-14.png'),
      tint: '#00000000', coverTint: '#FFFFFFBF', coverText: '#1F1F1F', card: '#00000000', cardText: '#1F1F1F', namesColor: '#1F1F1F', guestColor: '#1F1F1F',
    },
  }),
  'minimalist-05': def({
    id: 'minimalist-05', name: 'Minimalist 05 — Merah Muda',
    fonts: { eyebrow: 'bodoni', title: 'bodoni', names: 'greatVibes', body: 'inriaSerif' },
    colors: { bg: '#FFFFFF', alt: '#FFF3F3', surface: '#FFFFFF', primary: '#E08688', onPrimary: '#FFFFFF', heading: '#CA7173', text: '#5A5A5A', dark: '#CA7173', darkText: '#FFFFFF', overlay: '#CA7173' },
    art: {
      cover: U('pexels-san-wedding-6291113-1.jpg'), section: '', closing: U('pexels-san-wedding-6291113-1.jpg'),
      tint: '#00000000', coverTint: '#E08688B3', coverText: '#FFFFFF', card: '#FFFFFF', cardText: '#5A5A5A', namesColor: '#FFFFFF', guestColor: '#E08688',
    },
  }),
  'minimalist-06': def({
    id: 'minimalist-06', name: 'Minimalist 06 — Padang Rumput',
    fonts: { eyebrow: 'tenorSans', title: 'anticDidone', names: 'anticDidone', body: 'inriaSerif' },
    colors: { bg: '#FFFFFF', alt: '#EEF1EA', surface: '#FFFFFF', primary: '#4B5E37', onPrimary: '#FFFFFF', heading: '#1F1F1F', text: '#272727', dark: '#4B5E37', darkText: '#FFFFFF', overlay: '#1F1F1F' },
    uppercaseNames: true,
    art: {
      cover: U('pexels-fadhil-wy-11914376.jpg'), section: '', closing: U('pexels-fadhil-wy-11914376.jpg'),
      tint: '#00000000', coverTint: '#1F1F1F8C', coverText: '#FFFFFF', card: '#00000000', cardText: '#FFFFFF', namesColor: '#FFFFFF', guestColor: '#FFFFFF',
    },
  }),
  'minimalist-07': def({
    id: 'minimalist-07', name: 'Minimalist 07 — Daun Sage',
    fonts: { eyebrow: 'tenorSans', title: 'dmSerif', names: 'dmSerif', body: 'inriaSerif' },
    colors: { bg: '#FFFFFF', alt: '#DBE0D9', surface: '#FFFFFF', primary: '#54604F', onPrimary: '#FFFFFF', heading: '#54604F', text: '#4A4A4A', dark: '#54604F', darkText: '#FFFFFF', overlay: '#54604F' },
    art: {
      cover: U('nordwood-themes-R53t-Tg6J4c-unsplash-1-1.png'), section: U('nordwood-themes-R53t-Tg6J4c-unsplash-1-1.png'), closing: U('flower-vase-02.jpg'),
      tint: '#FFFFFF66', coverText: '#54604F', card: '#FFFFFFB3', cardText: '#54604F', namesColor: '#54604F', guestColor: '#54604F',
      coverDecor: [{ src: U('Leaf-1-3.png'), at: 'top-right', width: '55%', bleed: true }, { src: U('Leaf-1-3.png'), at: 'bottom-left', width: '45%', bleed: true }],
    },
  }),
  'minimalist-08': def({
    id: 'minimalist-08', name: 'Minimalist 08 — Terakota',
    fonts: { eyebrow: 'bodoni', title: 'bodoni', names: 'dmSerif', body: 'inriaSerif' },
    colors: { bg: '#FFF5ED', alt: '#F2EDDA', surface: '#FFFFFF', primary: '#C16D41', onPrimary: '#FFFFFF', heading: '#8F461F', text: '#2C2C2C', dark: '#C16D41', darkText: '#FFFFFF', overlay: '#8F461F' },
    art: {
      cover: U('01-1-scaled-1.jpg'), section: '', closing: U('pexels-sultan-basmallah-10678740.jpg'),
      tint: '#00000000', coverTint: '#C16D41E6', coverText: '#FFFFFF', card: '#FFF5ED', cardText: '#8F461F', namesColor: '#FFFFFF', guestColor: '#C16D41',
    },
  }),
  'minimalist-09': def({
    id: 'minimalist-09', name: 'Minimalist 09 — Hijau Toska',
    fonts: { eyebrow: 'imperial', title: 'bodoni', names: 'bodoni', body: 'inriaSerif' },
    colors: { bg: '#FFFFFF', alt: '#EBEBEB', surface: '#FFFFFF', primary: '#295656', onPrimary: '#FFFFFF', heading: '#295656', text: '#2C2C2C', dark: '#295656', darkText: '#FFFFFF', overlay: '#295656' },
    uppercaseNames: true,
    art: {
      cover: U('pexels-san-wedding-4101127.jpg'), section: '', closing: U('pexels-san-wedding-4101122.jpg'),
      tint: '#00000000', coverTint: '#295656B3', coverText: '#FFFFFF', card: '#FFFFFFEB', cardText: '#2C2C2C', namesColor: '#FFFFFF', guestColor: '#295656',
    },
  }),
  'minimalist-10': def({
    id: 'minimalist-10', name: 'Minimalist 10 — Mauve Cokelat',
    fonts: { eyebrow: 'tenorSans', title: 'cormorantGaramond', names: 'imperial', body: 'inriaSerif' },
    colors: { bg: '#FFFFFF', alt: '#F5EFED', surface: '#FFFFFF', primary: '#AA8D85', onPrimary: '#FFFFFF', heading: '#AA8D85', text: '#332422', dark: '#AA8D85', darkText: '#FFFFFF', overlay: '#332422' },
    art: {
      cover: U('samantha-gades-x40Q9jrEVT0-unsplash-1.png'), section: '', closing: U('samantha-gades-x40Q9jrEVT0-unsplash-1.png'),
      tint: '#00000000', coverTint: '#332422D9', coverText: '#FFFFFF', card: '#00000000', cardText: '#FFFFFF', namesColor: '#FFFFFF', guestColor: '#E09980',
    },
  }),
}

export const MINIMALIST_PRESET_IDS = Object.keys(MINIMALIST_PRESETS)

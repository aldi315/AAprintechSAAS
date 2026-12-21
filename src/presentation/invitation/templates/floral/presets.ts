/**
 * Tema Floral — preset untuk Floral 01, 03, 05, 06, 07, 08, 09 & 10.
 *
 * Seperti Luxury & Adat, tema Floral memakai komponen section Premium
 * (`*_premium`) dengan gaya cover 'art'; lukisan cat air & bunga diambil
 * langsung dari aaprintech.com. File ini murni data (tanpa next/font) agar
 * aman diimpor oleh seed.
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

export const FLORAL_PRESETS: Record<string, PremiumPreset> = {
  'floral-01': def({
    id: 'floral-01', name: 'Floral 01 — Pantai Cokelat',
    fonts: { eyebrow: 'greatVibes', title: 'dmSerif', names: 'greatVibes', body: 'inriaSerif' },
    colors: { bg: '#FFFFFF', alt: '#FAFAF5', surface: '#FFFFFF', primary: '#9D7549', onPrimary: '#FFFFFF', heading: '#9D7549', text: '#3F3A36', dark: '#9D7549', darkText: '#FFFFFF', overlay: '#3F3A36' },
    art: {
      cover: U('portrait-beautiful-young-wedding-couple-beach.jpg'), section: U('Background-Watercolor.jpg'), closing: U('portrait-beautiful-young-wedding-couple-beach.jpg'),
      tint: '#FFFFFF59', coverTint: '#1F1F1F8C', coverText: '#FFFFFF', card: '#1F1F1FB3', cardText: '#FFFFFF', namesColor: '#FFFFFF', guestColor: '#FFFFFF',
    },
  }),
  'floral-03': def({
    id: 'floral-03', name: 'Floral 03 — Bunga Jingga',
    fonts: { eyebrow: 'greatVibes', title: 'dmSerif', names: 'dmSerif', body: 'inriaSerif' },
    colors: { bg: '#FFFFFF', alt: '#FFF4EE', surface: '#FFFFFF', primary: '#E7814D', onPrimary: '#FFFFFF', heading: '#463022', text: '#463022', dark: '#463022', darkText: '#FFFFFF', overlay: '#463022', button: '#F79665', onButton: '#FFFFFF' },
    art: {
      cover: U('zonamerah_wedding_floral_background_in_black-orange_87db9a9c-2e51-4f0e-81c5-c4d6f5e22de1.png'), section: '',
      closing: U('zonamerah_wedding_floral_background_in_black-orange_87db9a9c-2e51-4f0e-81c5-c4d6f5e22de1.png'),
      tint: '#00000000', coverTint: '#1C120CB3', coverText: '#FFFFFF', card: '#FFFFFF', cardText: '#463022', namesColor: '#F79665', guestColor: '#E7814D',
    },
  }),
  'floral-05': def({
    id: 'floral-05', name: 'Floral 05 — Cat Air Sage',
    fonts: { eyebrow: 'playfair', title: 'playfair', names: 'playfair', body: 'inriaSerif' },
    colors: { bg: '#FFFFFF', alt: '#F6F6F1', surface: '#FFFFFF', primary: '#ADAEA7', onPrimary: '#FFFFFF', heading: '#757670', text: '#5C5D57', dark: '#757670', darkText: '#FFFFFF', overlay: '#757670', button: '#AEB396', onButton: '#FFFFFF' },
    art: {
      cover: U('Picture1.webp'), section: U('Background-Watercolor.jpg'), tint: '#FFFFFF73', coverText: '#757670', card: '#00000000', cardText: '#757670', namesColor: '#757670', guestColor: '#757670',
      coverEmblem: { src: U('luis-tosta-MEZDyn98La8-unsplash-1.png'), width: '150px' },
    },
  }),
  'floral-06': def({
    id: 'floral-06', name: 'Floral 06 — Bukit Pinus',
    fonts: { eyebrow: 'montserrat', title: 'montserrat', names: 'montserrat', body: 'inriaSerif' },
    colors: { bg: '#FFFFFF', alt: '#F3F5F2', surface: '#FFFFFF', primary: '#77847B', onPrimary: '#FFFFFF', heading: '#2A2A2A', text: '#2A2A2A', dark: '#626C65', darkText: '#FFFFFF', overlay: '#626C65', button: '#626C65', onButton: '#FFFFFF' },
    uppercaseNames: true, titleWeight: 600,
    art: {
      cover: U('02-1-1.webp'), section: U('Picture1.jpg'), alt: U('02-1-1.webp'), closing: U('02-1-1.webp'),
      tint: '#FFFFFF8C', coverTint: '#FFFFFF59', coverText: '#2A2A2A', card: '#FFFFFFCC', cardText: '#2A2A2A', namesColor: '#2A2A2A', guestColor: '#626C65',
      coverDecor: [{ src: U('01-1-2.webp'), at: 'fill', opacity: 0.85 }],
    },
  }),
  'floral-07': def({
    id: 'floral-07', name: 'Floral 07 — Pohon Musim Gugur',
    fonts: { eyebrow: 'greatVibes', title: 'dmSerif', names: 'dmSerif', body: 'inriaSerif' },
    colors: { bg: '#FFFFFF', alt: '#FFFBF6', surface: '#FFFFFF', primary: '#E6BA79', onPrimary: '#533327', heading: '#533327', text: '#3F3A36', dark: '#533327', darkText: '#FFFFFF', overlay: '#533327', button: '#E6BA79', onButton: '#FFFFFF' },
    uppercaseNames: true,
    art: {
      cover: U('01.jpg'), section: U('Watercolor-26.jpg'), tint: '#FFFFFF8C', coverText: '#533327', card: '#FFFFFFB3', cardText: '#533327', namesColor: '#533327', guestColor: '#7E5341',
    },
  }),
  'floral-08': def({
    id: 'floral-08', name: 'Floral 08 — Hutan Biru',
    fonts: { eyebrow: 'dmSerif', title: 'dmSerif', names: 'greatVibes', body: 'inriaSerif' },
    colors: { bg: '#00164E', alt: '#0A2463', surface: '#FFFFFF14', primary: '#CC965A', onPrimary: '#FFFFFF', heading: '#FFBF78', text: '#FFFFFF', dark: '#000B2E', darkText: '#FFFFFF', overlay: '#000B2E' },
    art: {
      cover: U('watercolor_blue_misty_pine_forest_blue_moon.png'), section: U('watercolor_blue_misty_pine_forest_blue_moon2.png'), closing: U('watercolor_blue_misty_pine_forest_blue_moon.png'),
      tint: '#00164ED9', coverTint: '#00164E59', coverText: '#FFFFFF', card: '#00000000', cardText: '#FFFFFF', namesColor: '#FFFFFF', guestColor: '#FFBF78',
    },
  }),
  'floral-09': def({
    id: 'floral-09', name: 'Floral 09 — Eucalyptus Hijau',
    fonts: { eyebrow: 'dmSerif', title: 'dmSerif', names: 'greatVibes', body: 'inriaSerif' },
    colors: { bg: '#213126', alt: '#1A2A1F', surface: '#667D6366', primary: '#BF8B61', onPrimary: '#FFFFFF', heading: '#BF8B61', text: '#FFFFFF', dark: '#16221A', darkText: '#FFFFFF', overlay: '#16221A' },
    art: {
      cover: U('pexels-san-wedding-5544649.jpg'),
      section: U('zonamerah_dark_watercolor_background_design_with_moody_eucalypt_64176b01-c8d4-4565-b57f-a7d5bff753e9.png'),
      closing: U('pexels-san-wedding-5544649.jpg'),
      tint: '#213126CC', coverTint: '#2131268C', coverText: '#FFFFFF', card: '#F5F5F5EB', cardText: '#463022', namesColor: '#BF8B61', guestColor: '#463022',
    },
  }),
  'floral-10': def({
    id: 'floral-10', name: 'Floral 10 — Daun Terakota',
    fonts: { eyebrow: 'tenorSans', title: 'dmSerif', names: 'dmSerif', body: 'inriaSerif' },
    colors: { bg: '#FFFBF6', alt: '#F2EDDA', surface: '#FFFFFF', primary: '#C16D41', onPrimary: '#FFFFFF', heading: '#8F461F', text: '#535353', dark: '#C16D41', darkText: '#FFFFFF', overlay: '#8F461F' },
    art: {
      cover: U('9435564_4176376-scaled-1.jpg'), section: '', closing: U('bride-groom-kiss-canopy-balloons.jpg'),
      tint: '#00000000', coverTint: '#C16D41D9', coverText: '#FFFFFF', card: '#F2EDDA', cardText: '#8F461F', namesColor: '#FFFFFF', guestColor: '#8F461F',
    },
  }),
}

export const FLORAL_PRESET_IDS = Object.keys(FLORAL_PRESETS)

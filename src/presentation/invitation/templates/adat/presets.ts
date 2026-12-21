/**
 * Tema Adat — preset untuk Adat Bali, Banjar, Batak, Betawi, Bugis, Jawa,
 * Jawa Batik, Kalimantan, Minang, Papua & Sunda.
 *
 * Sama seperti Luxury, tema Adat memakai komponen section Premium (`*_premium`)
 * dengan gaya cover 'art'. Ornamen khas daerah (mandala Bali, gunungan wayang,
 * ornamen Dayak, rumah gadang, dst.) diambil langsung dari aaprintech.com.
 * File ini murni data (tanpa next/font) agar aman diimpor oleh seed.
 */
import type { PremiumPreset, PresetArt } from '../premium/presets'

const U = (path: string) => `https://aaprintech.com/wp-content/uploads/2025/10/${path}`

const base = {
  radius: 6,
  buttonRadius: 4,
  titleWeight: 400,
  ornament: 'none' as const,
  cover: 'art' as const,
  event: 'card' as const,
  couple: 'arch' as const,
}

type Def = Omit<PremiumPreset, keyof typeof base | 'art'> & Partial<typeof base> & { art: PresetArt }

const def = (p: Def): PremiumPreset => ({ ...base, ...p })

export const ADAT_PRESETS: Record<string, PremiumPreset> = {
  'adat-bali': def({
    id: 'adat-bali', name: 'Adat Bali — Mandala Ungu',
    fonts: { eyebrow: 'imperial', title: 'bodoni', names: 'bodoni', body: 'inriaSerif' },
    colors: { bg: '#2A0647', alt: '#2A0647', surface: '#110719B3', primary: '#FFB050', onPrimary: '#2A0647', heading: '#FFB050', text: '#FFFFFF', dark: '#110719', darkText: '#FFFFFF', overlay: '#110719', button: '#FFB050', onButton: '#2A0647' },
    uppercaseNames: true,
    art: {
      cover: U('abstract-purple-watercolor-splash-background-texture-design.jpg'), section: U('abstract-purple-watercolor-splash-background-texture-design.jpg'),
      alt: U('Bugoy-Pawiwahan_agung-pandit-wiguna-5238338-1-1.jpg'), closing: U('Bugoy-Pawiwahan_agung-pandit-wiguna-5238338-1-1.jpg'),
      tint: '#2A0647D9', coverTint: '#11071966', coverText: '#FFFFFF', card: '#11071999', cardText: '#FFFFFF', namesColor: '#FFFFFF', guestColor: '#FFB050',
      coverDecor: [{ src: U('01.svg'), at: 'top-left', width: '62%', bleed: true }, { src: U('01.svg'), at: 'top-right', width: '62%', bleed: true }],
    },
  }),
  'adat-banjar': def({
    id: 'adat-banjar', name: 'Adat Banjar — Sasirangan Toska',
    fonts: { eyebrow: 'tenorSans', title: 'dmSerif', names: 'dmSerif', body: 'inriaSerif' },
    colors: { bg: '#C8ECEC', alt: '#EEFFFF', surface: '#FFFFFF', primary: '#006368', onPrimary: '#FFFFFF', heading: '#006368', text: '#3D4B4B', dark: '#005459', darkText: '#FFFFFF', overlay: '#006368' },
    uppercaseNames: true,
    art: {
      cover: '', section: '', tint: '#00000000', coverText: '#006368', card: '#006368', cardText: '#FFFFFF', namesColor: '#006368', guestColor: '#FFFFFF',
      coverDecor: [{ src: U('01-3-1.png'), at: 'top-left', width: '190%' }, { src: U('01-3-1.png'), at: 'bottom-right', width: '190%' }],
    },
  }),
  'adat-batak': def({
    id: 'adat-batak', name: 'Adat Batak — Ulos Hitam',
    fonts: { eyebrow: 'tenorSans', title: 'dmSerif', names: 'dmSerif', body: 'inriaSerif' },
    colors: { bg: '#1D1D1D', alt: '#161616', surface: '#2C2B2B', primary: '#F2EDDA', onPrimary: '#1D1D1D', heading: '#F2EDDA', text: '#E7E7E7', dark: '#161616', darkText: '#FFFFFF', overlay: '#161616', button: '#5F0000', onButton: '#FFFFFF' },
    art: {
      cover: '', section: '', tint: '#00000000', coverText: '#F2EDDA', card: '#2C2B2BC7', cardText: '#FFFFFF', namesColor: '#F2EDDA', guestColor: '#F2EDDA',
      coverDecor: [{ src: U('01-4.svg'), at: 'fill' }],
    },
  }),
  'adat-betawi': def({
    id: 'adat-betawi', name: 'Adat Betawi — Ondel-ondel Biru',
    fonts: { eyebrow: 'imperial', title: 'dmSerif', names: 'dmSerif', body: 'poppins' },
    colors: { bg: '#A1C2F1', alt: '#C9DFFF', surface: '#FFFFFF8C', primary: '#42648F', onPrimary: '#FFFFFF', heading: '#42648F', text: '#2F3D52', dark: '#42648F', darkText: '#FFFFFF', overlay: '#42648F', button: '#C9DFFF', onButton: '#42648F' },
    art: {
      cover: '', section: '', tint: '#00000000', coverText: '#FFFFFF', card: '#5F91D6', cardText: '#FFFFFF', namesColor: '#FFFFFF', guestColor: '#FFFFFF',
      coverDecor: [{ src: U('02-1.svg'), at: 'bottom', width: '100%', opacity: 0.5 }],
      coverEmblem: { src: U('01-10.png'), width: '210px' },
    },
  }),
  'adat-bugis': def({
    id: 'adat-bugis', name: 'Adat Bugis — Songket Merah Muda',
    fonts: { eyebrow: 'bodoni', title: 'bodoni', names: 'greatVibes', body: 'inriaSerif' },
    colors: { bg: '#2A2A2A', alt: '#1D1D1D', surface: '#3B3B3B', primary: '#F875AA', onPrimary: '#FFFFFF', heading: '#FFFFFF', text: '#E6E6E6', dark: '#1D1D1D', darkText: '#FFFFFF', overlay: '#1D1D1D', button: '#3B3B3B', onButton: '#FFFFFF' },
    art: {
      cover: U('pexels-danu-hidayatur-rahman-5562915.jpg'), section: U('03-scaled.png'), alt: U('03-scaled.png'), closing: U('pexels-danu-hidayatur-rahman-5562915.jpg'),
      tint: '#00000000', coverTint: '#000000A6', coverText: '#FFFFFF', card: '#00000000', cardText: '#FFFFFF', namesColor: '#F875AA', guestColor: '#F875AA',
      coverDecor: [{ src: U('02-6-scaled.png'), at: 'fill' }],
    },
  }),
  'adat-jawa': def({
    id: 'adat-jawa', name: 'Adat Jawa — Gunungan Wayang',
    fonts: { eyebrow: 'imperial', title: 'times', names: 'imperial', body: 'inriaSerif' },
    colors: { bg: '#1B1A1A', alt: '#131212', surface: '#262424', primary: '#DF9208', onPrimary: '#FFFFFF', heading: '#DF9208', text: '#E6E6E6', dark: '#131212', darkText: '#FFFFFF', overlay: '#131212', button: '#262424', onButton: '#FFFFFF' },
    titleWeight: 400,
    art: {
      cover: '', section: '', tint: '#00000000', coverText: '#FFFFFF', card: '#00000000', cardText: '#FFFFFF', namesColor: '#FFFFFF', guestColor: '#DF9208',
      coverDecor: [{ src: U('wayang-02.png'), at: 'center', width: '100%', opacity: 0.35 }],
      coverEmblem: { src: U('wayang-01.svg'), width: '120px' },
    },
  }),
  'adat-jawa-batik': def({
    id: 'adat-jawa-batik', name: 'Adat Jawa — Batik Kawung',
    fonts: { eyebrow: 'bodoni', title: 'bodoni', names: 'bodoni', body: 'inriaSerif' },
    colors: { bg: '#3E4146', alt: '#3E4146', surface: '#2A2A2ADB', primary: '#E0A15A', onPrimary: '#1F1F1F', heading: '#FFFFFF', text: '#F0F0F0', dark: '#2A2A2A', darkText: '#FFFFFF', overlay: '#1F1F1F', button: '#2A2A2A', onButton: '#FFFFFF' },
    art: {
      cover: U('pexels-willy-wft-9915166.jpg'), section: U('ulos-batik.jpg'), alt: U('pexels-willy-wft-9915166.jpg'), closing: U('pexels-willy-wft-9915166.jpg'),
      tint: '#3E4146E6', coverTint: '#00000099', coverText: '#FFFFFF', card: '#2A2A2AE0', cardText: '#FFFFFF', namesColor: '#FFFFFF', guestColor: '#E0A15A',
    },
  }),
  'adat-kalimantan': def({
    id: 'adat-kalimantan', name: 'Adat Kalimantan — Ornamen Dayak',
    fonts: { eyebrow: 'tenorSans', title: 'prata', names: 'prata', body: 'inriaSerif' },
    colors: { bg: '#161616', alt: '#161616', surface: '#313131', primary: '#FFDF61', onPrimary: '#161616', heading: '#FFDF61', text: '#F0F0F0', dark: '#101010', darkText: '#FFFFFF', overlay: '#101010', button: '#FFDF61', onButton: '#161616' },
    uppercaseNames: true,
    art: {
      cover: U('ethnic_batik_kalimantan_seamless_pattern_03.webp'), section: U('ethnic_batik_kalimantan_seamless_pattern_03.webp'),
      tint: '#161616F0', coverTint: '#161616EB', coverText: '#FFFFFF', card: '#00000000', cardText: '#FFFFFF', namesColor: '#FFFFFF', guestColor: '#FFDF61',
      coverEmblem: { src: U('01-2.svg'), width: '170px' },
    },
  }),
  'adat-minang': def({
    id: 'adat-minang', name: 'Adat Minang — Rumah Gadang Marun',
    fonts: { eyebrow: 'montserrat', title: 'montserrat', names: 'imperial', body: 'inriaSerif' },
    colors: { bg: '#740002', alt: '#520001', surface: '#520001', primary: '#FFB050', onPrimary: '#520001', heading: '#FFB050', text: '#FFFFFF', dark: '#520001', darkText: '#FFFFFF', overlay: '#520001', button: '#520001', onButton: '#FFD9B7' },
    titleWeight: 600,
    art: {
      cover: U('LUXEE-06-01.jpg'), section: U('LUXEE-06-01.jpg'), alt: '', closing: U('LUXEE-06-01.jpg'),
      tint: '#740002D9', coverTint: '#7400028C', coverText: '#FFFFFF', card: '#520001E6', cardText: '#FFFFFF', namesColor: '#FFB050', guestColor: '#FFB050',
      coverDecor: [{ src: U('pattern-sparator.png'), at: 'top', width: '100%' }, { src: U('pattern-sparator.png'), at: 'bottom', width: '100%' }],
      coverEmblem: { src: U('decoration-quotes.png'), width: '230px' },
    },
  }),
  'adat-papua': def({
    id: 'adat-papua', name: 'Adat Papua — Tifa Cokelat',
    fonts: { eyebrow: 'tenorSans', title: 'dmSerif', names: 'greatVibes', body: 'inriaSerif' },
    colors: { bg: '#FFFFFF', alt: '#FFEED5', surface: '#FFFFFF', primary: '#C0A275', onPrimary: '#FFFFFF', heading: '#251310', text: '#2F2F2F', dark: '#251310', darkText: '#FFFFFF', overlay: '#251310' },
    art: {
      cover: U('father-daughter-dani-tribe-traditional-clothes-standing-together-greenery-forest-papua.jpg'), section: U('02-1-2.png'), alt: U('02-1-2.png'),
      closing: U('father-daughter-dani-tribe-traditional-clothes-standing-together-greenery-forest-papua.jpg'),
      tint: '#00000000', coverTint: '#070707C7', coverText: '#FFFFFF', card: '#00000000', cardText: '#FFFFFF', namesColor: '#C0A275', guestColor: '#FFFFFF',
      coverEmblem: { src: U('Asset-1-1.svg'), width: '90px' },
    },
  }),
  'adat-sunda': def({
    id: 'adat-sunda', name: 'Adat Sunda — Kujang Cokelat',
    fonts: { eyebrow: 'imperial', title: 'cormorantGaramond', names: 'dmSerif', body: 'inriaSerif' },
    colors: { bg: '#FFFFFF', alt: '#FBF6F0', surface: '#FFFFFF', primary: '#92643F', onPrimary: '#FFFFFF', heading: '#52341C', text: '#3F3A36', dark: '#52341C', darkText: '#FFFFFF', overlay: '#463022', button: '#463022', onButton: '#FFFFFF' },
    art: {
      cover: U('wear-ring-wedding-ring-love-couple.jpg'), section: '', alt: '', closing: U('wear-ring-wedding-ring-love-couple.jpg'),
      tint: '#00000000', coverTint: '#92643FD9', coverText: '#FFFFFF', card: '#00000000', cardText: '#FFFFFF', namesColor: '#DBC177', guestColor: '#FFFFFF',
      coverEmblem: { src: U('05-white.png'), width: '56px' },
    },
  }),
}

export const ADAT_PRESET_IDS = Object.keys(ADAT_PRESETS)

/**
 * Luxury family — preset untuk Luxury 01–16 dan TOP #1.
 *
 * Tema Luxury memakai komponen section Premium (`*_premium`); bedanya ada pada
 * lukisan latar (`art`) per section yang diambil langsung dari aaprintech.com,
 * plus palet & font masing-masing demo. File ini murni data (tanpa next/font)
 * agar aman diimpor oleh seed.
 */
import type { PremiumPreset, PresetArt } from '../premium/presets'

const U = (path: string) => `https://aaprintech.com/wp-content/uploads/2025/10/${path}`
const U26 = (path: string) => `https://aaprintech.com/wp-content/uploads/2026/04/${path}`

const base = {
  radius: 8,
  buttonRadius: 999,
  titleWeight: 400,
  ornament: 'none' as const,
  cover: 'art' as const,
  event: 'card' as const,
}

type Def = Omit<PremiumPreset, keyof typeof base | 'art'> & Partial<typeof base> & { art: PresetArt }

const def = (p: Def): PremiumPreset => ({ ...base, ...p })

export const LUXURY_PRESETS: Record<string, PremiumPreset> = {
  'luxury-01': def({
    id: 'luxury-01', name: 'Luxury 01 — Joglo Renda Cokelat',
    fonts: { eyebrow: 'imperial', title: 'bodoni', names: 'imperial', body: 'inriaSerif' },
    colors: { bg: '#24160D', alt: '#24160D', surface: '#00000066', primary: '#FFDCAA', onPrimary: '#3B2416', heading: '#FFFFFF', text: '#FFFFFF', dark: '#1A0F08', darkText: '#FFFFFF', overlay: '#2B1A10', button: '#6B3B20', onButton: '#FFFFFF' },
    couple: 'card', uppercaseNames: false,
    art: { cover: U('06-6-scaled-1.webp'), section: U('06-6-scaled-1.webp'), alt: U('08-4-scaled-1.webp'), closing: U('08-3-scaled-1.webp'), tint: '#00000073', coverTint: '#00000059', coverText: '#FFFFFF', card: '#00000000', cardText: '#FFFFFF', namesColor: '#FFFFFF', guestColor: '#FFFFFF' },
  }),
  'luxury-02': def({
    id: 'luxury-02', name: 'Luxury 02 — Merak Hijau',
    fonts: { eyebrow: 'imperial', title: 'philosopher', names: 'dmSerif', body: 'inriaSerif' },
    colors: { bg: '#0C3022', alt: '#0C3022', surface: '#0000008C', primary: '#FFE694', onPrimary: '#0C3022', heading: '#FFFFFF', text: '#FFFFFF', dark: '#051A12', darkText: '#FFFFFF', overlay: '#0C3022', button: '#FFFFFF', onButton: '#2C2C2C' },
    couple: 'arch',
    art: { cover: U('01.png'), section: U('01-4.webp'), alt: U('02-5.webp'), closing: U('01-4.webp'), tint: '#00000040', coverText: '#FFFFFF', card: '#000000A6', cardText: '#FFFFFF', namesColor: '#FFE694', guestColor: '#FFE694' },
  }),
  'luxury-03': def({
    id: 'luxury-03', name: 'Luxury 03 — Tropis Zaitun',
    fonts: { eyebrow: 'imperial', title: 'philosopher', names: 'imperial', body: 'inriaSerif' },
    colors: { bg: '#444522', alt: '#444522', surface: '#6B6A3FCC', primary: '#F0C195', onPrimary: '#444522', heading: '#FFFFFF', text: '#FFFFFF', dark: '#2E2F16', darkText: '#FFFFFF', overlay: '#444522', button: '#FFB050', onButton: '#FFFFFF' },
    couple: 'card',
    art: { cover: U('03-7-scaled-1.webp'), section: U('02-7-scaled-1.webp'), tint: '#44452299', coverText: '#2C2C2C', card: '#2C2C2CD9', cardText: '#FFFFFF', namesColor: '#F0A868', guestColor: '#FFB050' },
  }),
  'luxury-04': def({
    id: 'luxury-04', name: 'Luxury 04 — Oval Sage',
    fonts: { eyebrow: 'imperial', title: 'philosopher', names: 'imperial', body: 'inriaSerif' },
    colors: { bg: '#5E6650', alt: '#5E6650', surface: '#00000040', primary: '#FFF3D8', onPrimary: '#404D2B', heading: '#FFFFFF', text: '#FFFFFF', dark: '#404D2B', darkText: '#FFFFFF', overlay: '#404D2B', button: '#FFFFFF', onButton: '#404D2B' },
    couple: 'arch',
    art: { cover: U('02-UNDANGAN-2-scaled-1.jpg'), section: U('02-UNDANGAN-2-scaled-1.jpg'), tint: '#2B2B2BA6', coverText: '#404D2B', card: '#00000000', cardText: '#404D2B', namesColor: '#404D2B', guestColor: '#404D2B' },
  }),
  'luxury-05': def({
    id: 'luxury-05', name: 'Luxury 05 — Cat Air Biru',
    fonts: { eyebrow: 'imperial', title: 'bodoni', names: 'imperial', body: 'inriaSerif' },
    colors: { bg: '#7F98DB', alt: '#7F98DB', surface: '#FFFFFF26', primary: '#FFE28A', onPrimary: '#4360A3', heading: '#FFFFFF', text: '#FFFFFF', dark: '#4360A3', darkText: '#FFFFFF', overlay: '#4360A3', button: '#4360A3', onButton: '#FFFFFF' },
    couple: 'split',
    art: { cover: U('02-2.webp'), section: U('02-2.webp'), tint: '#4360A3B3', coverText: '#4360A3', card: '#FFFFFFB3', cardText: '#4360A3', namesColor: '#C9A43B', guestColor: '#C9A43B' },
  }),
  'luxury-06': def({
    id: 'luxury-06', name: 'Luxury 06 — Bali Kelabu',
    fonts: { eyebrow: 'imperial', title: 'bodoni', names: 'bodoni', body: 'inriaSerif' },
    colors: { bg: '#8D93A5', alt: '#8D93A5', surface: '#2C2C2CB3', primary: '#F5D77A', onPrimary: '#2C2C2C', heading: '#FFFFFF', text: '#FFFFFF', dark: '#2C2C2C', darkText: '#FFFFFF', overlay: '#2C2C2C', button: '#FFFFFF', onButton: '#2C2C2C' },
    couple: 'arch', uppercaseNames: true,
    art: { cover: U('01-3.webp'), section: U('01-3.webp'), tint: '#00000026', coverText: '#FFFFFF', card: '#2C2C2CE6', cardText: '#FFFFFF', namesColor: '#FFFFFF', guestColor: '#F5D77A' },
  }),
  'luxury-07': def({
    id: 'luxury-07', name: 'Luxury 07 — Minang Marun',
    fonts: { eyebrow: 'imperial', title: 'montserrat', names: 'imperial', body: 'inriaSerif' },
    colors: { bg: '#4E1313', alt: '#4E1313', surface: '#410001CC', primary: '#FFB050', onPrimary: '#4E1313', heading: '#FFFFFF', text: '#FFFFFF', dark: '#410001', darkText: '#FFFFFF', overlay: '#410001' },
    couple: 'arch', titleWeight: 600,
    art: {
      cover: U('06-2.webp'), section: U('06-2.webp'), tint: '#410001B3', coverTint: '#7C1817B3', coverText: '#FFFFFF', card: '#410001E6', cardText: '#FFFFFF', namesColor: '#FFB050', guestColor: '#FFB050',
      coverDecor: [{ src: U('01-5.webp'), at: 'top', width: '100%' }],
    },
  }),
  'luxury-08': def({
    id: 'luxury-08', name: 'Luxury 08 — Hutan Kupu-kupu',
    fonts: { eyebrow: 'imperial', title: 'anticDidone', names: 'imperial', body: 'inriaSerif' },
    colors: { bg: '#2E241F', alt: '#2E241F', surface: '#FFFFFF14', primary: '#B5B85A', onPrimary: '#2E241F', heading: '#B5B85A', text: '#FFFFFF', dark: '#1F1814', darkText: '#FFFFFF', overlay: '#2E241F', button: '#A08A3A', onButton: '#FFFFFF' },
    couple: 'arch',
    art: { cover: U('01-7-scaled-1.webp'), section: '', alt: U('09-scaled-1.webp'), closing: U('01-7-scaled-1.webp'), tint: '#00000080', coverText: '#3A3A2A', card: '#1F2A1AD9', cardText: '#FFFFFF', namesColor: '#5A5A3A', guestColor: '#E8C45A' },
  }),
  'luxury-09': def({
    id: 'luxury-09', name: 'Luxury 09 — Taman Ungu',
    fonts: { eyebrow: 'imperial', title: 'alegreya', names: 'imperial', body: 'inriaSerif' },
    colors: { bg: '#7E54A2', alt: '#7E54A2', surface: '#3D185C99', primary: '#EEDCFD', onPrimary: '#3D185C', heading: '#FFFFFF', text: '#FFFFFF', dark: '#3D185C', darkText: '#FFFFFF', overlay: '#3D185C', button: '#C9A8E8', onButton: '#FFFFFF' },
    couple: 'arch',
    art: { cover: U('08-2-scaled-1.webp'), section: U('02-2.webp'), closing: U('08-2-scaled-1.webp'), tint: '#7E54A2E6', coverText: '#3D185C', card: '#2D2438D9', cardText: '#FFFFFF', namesColor: '#7E54A2', guestColor: '#C9A8E8' },
  }),
  'luxury-10': def({
    id: 'luxury-10', name: 'Luxury 10 — Taman Air Mancur',
    fonts: { eyebrow: 'imperial', title: 'dmSerif', names: 'imperial', body: 'inriaSerif' },
    colors: { bg: '#D8F4FF', alt: '#D8F4FF', surface: '#FFFFFFE6', primary: '#74578A', onPrimary: '#FFFFFF', heading: '#74578A', text: '#333333', dark: '#74578A', darkText: '#FFFFFF', overlay: '#74578A' },
    couple: 'arch',
    art: { cover: U('04-5-scaled-1.webp'), section: U('05-5-scaled-1.webp'), tint: '#FFFFFF4D', coverText: '#333333', card: '#FFFFFFB3', cardText: '#333333', namesColor: '#74578A', guestColor: '#74578A' },
  }),
  'luxury-11': def({
    id: 'luxury-11', name: 'Luxury 11 — Air Terjun',
    fonts: { eyebrow: 'imperial', title: 'tenorSans', names: 'imperial', body: 'inriaSerif' },
    colors: { bg: '#D8F4FF', alt: '#D8F4FF', surface: '#FFFFFFE6', primary: '#E07A8C', onPrimary: '#FFFFFF', heading: '#E07A8C', text: '#333333', dark: '#3D97C4', darkText: '#FFFFFF', overlay: '#3D97C4' },
    couple: 'arch',
    art: { cover: U('19.webp'), section: U('05-5-scaled-1.webp'), alt: U('19.webp'), tint: '#FFFFFF59', coverText: '#333333', card: '#FFFFFFE6', cardText: '#3D97C4', namesColor: '#E07A8C', guestColor: '#3D97C4' },
  }),
  'luxury-12': def({
    id: 'luxury-12', name: 'Luxury 12 — Daun Persik',
    fonts: { eyebrow: 'imperial', title: 'philosopher', names: 'imperial', body: 'inriaSerif' },
    colors: { bg: '#D98E5F', alt: '#D98E5F', surface: '#96522599', primary: '#FFF1E6', onPrimary: '#965225', heading: '#FFFFFF', text: '#FFFFFF', dark: '#965225', darkText: '#FFFFFF', overlay: '#965225', button: '#C4622D', onButton: '#FFFFFF' },
    couple: 'arch',
    art: { cover: U('01-1.webp'), section: U('10.webp'), alt: U('01-1.webp'), tint: '#A7633566', coverText: '#FFFFFF', card: '#FFFFFF4D', cardText: '#5A3A20', namesColor: '#FFFFFF', guestColor: '#965225' },
  }),
  'luxury-13': def({
    id: 'luxury-13', name: 'Luxury 13 — Langit Biru',
    fonts: { eyebrow: 'imperial', title: 'philosopher', names: 'imperial', body: 'inriaSerif' },
    colors: { bg: '#1583AC', alt: '#1583AC', surface: '#08618399', primary: '#D8F4FF', onPrimary: '#086183', heading: '#FFFFFF', text: '#FFFFFF', dark: '#086183', darkText: '#FFFFFF', overlay: '#086183', button: '#1583AC', onButton: '#FFFFFF' },
    couple: 'card',
    art: { cover: U('01-1-1.webp'), section: U('01-1-1.webp'), tint: '#1583AC99', coverText: '#FFFFFF', card: '#FFFFFF66', cardText: '#1F3A4A', namesColor: '#FFFFFF', guestColor: '#086183' },
  }),
  'luxury-14': def({
    id: 'luxury-14', name: 'Luxury 14 — Anyaman Emas',
    fonts: { eyebrow: 'imperial', title: 'bodoni', names: 'imperial', body: 'inriaSerif' },
    colors: { bg: '#A8852F', alt: '#A8852F', surface: '#5F3D1080', primary: '#FFFFFF', onPrimary: '#5F3D10', heading: '#FFFFFF', text: '#FFFFFF', dark: '#5F3D10', darkText: '#FFFFFF', overlay: '#5F3D10', button: '#5F3D10', onButton: '#FFFFFF' },
    couple: 'arch',
    art: { cover: U('01-2.webp'), section: U('01-2.webp'), tint: '#5F3D1066', coverTint: '#4A300C99', coverText: '#FFFFFF', card: '#FFFFFFF2', cardText: '#5F3D10', namesColor: '#FFFFFF', guestColor: '#5F3D10' },
  }),
  'luxury-15': def({
    id: 'luxury-15', name: 'Luxury 15 — Bali Krem',
    fonts: { eyebrow: 'imperial', title: 'bodoni', names: 'bodoni', body: 'inriaSerif' },
    colors: { bg: '#9C928D', alt: '#9C928D', surface: '#726964CC', primary: '#F5D77A', onPrimary: '#313030', heading: '#FFFFFF', text: '#FFFFFF', dark: '#313030', darkText: '#FFFFFF', overlay: '#726964', button: '#FFFFFF', onButton: '#313030' },
    couple: 'arch', uppercaseNames: true,
    art: { cover: U('01-3-1.webp'), section: U('01-3-1.webp'), tint: '#72696466', coverText: '#FFFFFF', card: '#8F6B1FE6', cardText: '#FFFFFF', namesColor: '#FFFFFF', guestColor: '#FFFFFF' },
  }),
  'luxury-16': def({
    id: 'luxury-16', name: 'Luxury 16 — Gunung Berkabut',
    fonts: { eyebrow: 'imperial', title: 'montserrat', names: 'imperial', body: 'inriaSerif' },
    colors: { bg: '#484B38', alt: '#484B38', surface: '#2F332FCC', primary: '#B6BF88', onPrimary: '#1B1D1B', heading: '#FFFFFF', text: '#FFFFFF', dark: '#1B1D1B', darkText: '#FFFFFF', overlay: '#1B1D1B', button: '#2F332F', onButton: '#E8D57A' },
    couple: 'arch', titleWeight: 600,
    art: { cover: U('04-2.webp'), section: U('04-2.webp'), alt: U('13.webp'), tint: '#484B38D9', coverTint: '#00000040', coverText: '#FFFFFF', card: '#00000080', cardText: '#FFFFFF', namesColor: '#B6BF88', guestColor: '#E8D57A' },
  }),
  'top-01': def({
    id: 'top-01', name: 'TOP #1 — Langit Awan',
    fonts: { eyebrow: 'elsie', title: 'elsie', names: 'elsie', body: 'inriaSerif' },
    colors: { bg: '#5795B4', alt: '#5795B4', surface: '#FFFFFF', primary: '#2E6F96', onPrimary: '#FFFFFF', heading: '#2E6F96', text: '#242424', dark: '#014B7F', darkText: '#FFFFFF', overlay: '#014B7F' },
    couple: 'split', titleWeight: 400,
    art: {
      cover: U26('07-scaled.png'), section: U26('01.png'), tint: '#FFFFFF8C', coverTint: '#014B7F66', coverText: '#FFFFFF', card: '#FFFFFF', cardText: '#242424', namesColor: '#FFFFFF', guestColor: '#2E6F96',
      coverDecor: [{ src: U26('03.png'), at: 'bottom', width: '100%' }],
    },
  }),
}

export const LUXURY_PRESET_IDS = Object.keys(LUXURY_PRESETS)

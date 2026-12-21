/**
 * Tema acara satu orang: Birthday 01–04, Khitanan 01–06, Aqiqah 01–02 & Bridal Shower
 * (katalog aaprintech.com). Memakai komponen section Premium (`*_premium`) dengan
 * cover 'art'; gambar diambil langsung dari aaprintech.com.
 * File ini murni data (tanpa next/font) agar aman diimpor oleh seed.
 */
import type { PremiumPreset, PresetArt } from '../premium/presets'

const U = (path: string) => `https://aaprintech.com/wp-content/uploads/${path}`
const U10 = (file: string) => U(`2025/10/${file}`)

const base = {
  radius: 12,
  buttonRadius: 999,
  titleWeight: 400,
  ornament: 'none' as const,
  cover: 'art' as const,
  event: 'card' as const,
  couple: 'arch' as PremiumPreset['couple'],
}

type Def = Omit<PremiumPreset, keyof typeof base | 'art'> & Partial<typeof base> & { art: PresetArt }
const def = (p: Def): PremiumPreset => ({ ...base, ...p })

const KIDS_KHITAN = U10('Kids-Khitan.png')

export const EVENT_PRESETS: Record<string, PremiumPreset> = {
  // ─── Birthday ──────────────────────────────────────────────────────────────
  'birthday-01': def({
    id: 'birthday-01', name: 'Birthday 01 — Pink Party',
    fonts: { eyebrow: 'englebert', title: 'englebert', names: 'niconne', body: 'poppins' },
    colors: { bg: '#E06A91', alt: '#D95F88', surface: '#482E74', primary: '#FFF0F5', onPrimary: '#482E74', heading: '#FFFFFF', text: '#FFFFFF', dark: '#482E74', darkText: '#FFFFFF', overlay: '#482E74', button: '#482E74', onButton: '#FFFFFF' },
    art: {
      cover: U10('pexels-karolina-grabowska-6256249.jpg'), section: U10('Picture1-2-scaled.png'),
      tint: '#E06A9100', coverTint: '#E06A91A6', coverText: '#FFFFFF', card: '#FFFFFF26', cardText: '#FFFFFF', namesColor: '#FFFFFF', guestColor: '#FFFFFF',
    },
  }),
  'birthday-02': def({
    id: 'birthday-02', name: 'Birthday 02 — Ungu Emas',
    fonts: { eyebrow: 'englebert', title: 'englebert', names: 'corinthia', body: 'poppins' },
    colors: { bg: '#250A47', alt: '#2E0F57', surface: '#3A1A63', primary: '#FCCF7F', onPrimary: '#250A47', heading: '#FCCF7F', text: '#FFFFFF', dark: '#1A0633', darkText: '#FFFFFF', overlay: '#250A47' },
    art: {
      cover: U10('pexels-fu-zhichao-587741.jpg'), section: U10('Picture1-2-scaled.png'),
      tint: '#250A4700', coverTint: '#250A47C7', coverText: '#FFFFFF', card: '#FFFFFF1A', cardText: '#FFFFFF', namesColor: '#FCCF7F', guestColor: '#FCCF7F',
      coverDecor: [{ src: U10('02-3.png'), at: 'bottom', width: '100%' }],
    },
  }),
  'birthday-03': def({
    id: 'birthday-03', name: 'Birthday 03 — Pastel Pink',
    fonts: { eyebrow: 'englebert', title: 'englebert', names: 'grandstander', body: 'poppins' },
    colors: { bg: '#FFDCE2', alt: '#FFFFFF', surface: '#FFFFFF', primary: '#BE4693', onPrimary: '#FFFFFF', heading: '#BE4693', text: '#2A2A2A', dark: '#BE4693', darkText: '#FFFFFF', overlay: '#BE4693' },
    art: {
      cover: U10('pexels-anastasiya-gepp-1462636.jpg'), section: U10('BG_Watercolour2.png'),
      tint: '#FFFFFF59', coverTint: '#FFDCE2BF', coverText: '#BE4693', card: '#FFFFFFE6', cardText: '#2A2A2A', namesColor: '#BE4693', guestColor: '#BE4693',
      coverDecor: [
        { src: U10('Birthday-3.webp'), at: 'top', width: '75%' },
        { src: U10('BDAY-03.webp'), at: 'bottom-left', width: '42%' },
        { src: U10('BDAY-02.webp'), at: 'bottom-right', width: '42%' },
      ],
    },
  }),
  'birthday-04': def({
    id: 'birthday-04', name: 'Birthday 04 — Biru Ceria',
    fonts: { eyebrow: 'englebert', title: 'englebert', names: 'grandstander', body: 'poppins' },
    colors: { bg: '#E2EEFF', alt: '#FFFFFF', surface: '#FFFFFF', primary: '#2484FF', onPrimary: '#FFFFFF', heading: '#2276E2', text: '#353535', dark: '#2276E2', darkText: '#FFFFFF', overlay: '#2276E2' },
    art: {
      cover: U10('pexels-mohd-arif-14408933-scaled-1.jpg'), section: U10('Bg_Watercolour-scaled-1.jpg'),
      tint: '#FFFFFF80', coverTint: '#E2EEFFBF', coverText: '#2276E2', card: '#FFFFFFE6', cardText: '#353535', namesColor: '#2276E2', guestColor: '#2484FF',
      coverDecor: [
        { src: U10('Happy-Birthday-clipart-01.webp'), at: 'top-right', width: '42%' },
        { src: U10('BDAY-01-scaled.png'), at: 'bottom', width: '100%' },
      ],
    },
  }),

  // ─── Khitanan ──────────────────────────────────────────────────────────────
  'khitanan-01': def({
    id: 'khitanan-01', name: 'Khitanan 01 — Krem Lembut',
    fonts: { eyebrow: 'elsie', title: 'elsieSwash', names: 'elsieSwash', body: 'inriaSerif' },
    colors: { bg: '#F8EDE3', alt: '#F5EBE0', surface: '#FFFFFF', primary: '#A88672', onPrimary: '#FFFFFF', heading: '#5C4637', text: '#363636', dark: '#7D6352', darkText: '#FFFFFF', overlay: '#7D6352' },
    couple: 'text',
    art: {
      cover: U('2025/01/WDP58-02-e1772874664361.png'), section: U('2025/01/WDP58-02-e1772874664361.png'),
      tint: '#F8EDE3CC', coverTint: '#F8EDE399', coverText: '#363636', card: '#FFFFFFCC', cardText: '#363636', namesColor: '#7D6352', guestColor: '#A88672',
      coverEmblem: { src: KIDS_KHITAN, width: '170px' },
      coupleArt: { src: KIDS_KHITAN, width: '200px' },
    },
  }),
  'khitanan-02': def({
    id: 'khitanan-02', name: 'Khitanan 02 — Editorial Merah',
    fonts: { eyebrow: 'lora', title: 'poltawski', names: 'poltawski', body: 'lora' },
    colors: { bg: '#F8F8F8', alt: '#FFFFFF', surface: '#FFFFFF', primary: '#D50E11', onPrimary: '#FFFFFF', heading: '#1D1D1D', text: '#303030', dark: '#520001', darkText: '#FFFFFF', overlay: '#1D1D1D' },
    uppercaseNames: true, titleWeight: 700, radius: 0, buttonRadius: 0,
    art: {
      cover: '', section: '',
      tint: '#00000000', coverTint: '#7A0A0C', coverText: '#FFFFFF', card: '#FFFFFFF2', cardText: '#303030', namesColor: '#FFFFFF', guestColor: '#D50E11',
      coverEmblem: { src: KIDS_KHITAN, width: '150px' },
      coverDecor: [{ src: U('2025/01/RoseKit-by-Elkit-7.webp'), at: 'bottom', width: '100%' }],
    },
  }),
  'khitanan-03': def({
    id: 'khitanan-03', name: 'Khitanan 03 — Cokelat Klasik',
    fonts: { eyebrow: 'cormorant', title: 'playfair', names: 'playfair', body: 'robotoCondensed' },
    colors: { bg: '#F5F5F5', alt: '#FFFFFF', surface: '#FFFFFF', primary: '#836146', onPrimary: '#FFFFFF', heading: '#523F30', text: '#2E251F', dark: '#523F30', darkText: '#FFFFFF', overlay: '#2E251F' },
    uppercaseNames: true, radius: 4, buttonRadius: 4,
    art: {
      cover: U('2025/12/pngtree-color-block-texture-light-brown-background-image_854640.jpg'), section: '',
      tint: '#00000000', coverTint: '#2E251FC7', coverText: '#FFFFFF', card: '#FFFFFF1A', cardText: '#FFFFFF', namesColor: '#C0976C', guestColor: '#C0976C',
      coverEmblem: { src: KIDS_KHITAN, width: '150px' },
    },
  }),
  'khitanan-04': def({
    id: 'khitanan-04', name: 'Khitanan 04 — Abu Emas',
    fonts: { eyebrow: 'poppins', title: 'cinzel', names: 'cinzel', body: 'poppins' },
    colors: { bg: '#FFFFFF', alt: '#E2E2E2', surface: '#FFFFFF', primary: '#A27349', onPrimary: '#FFFFFF', heading: '#A27349', text: '#2A2A2A', dark: '#573619', darkText: '#FFFFFF', overlay: '#573619' },
    couple: 'text', uppercaseNames: true, titleWeight: 600,
    art: {
      cover: U10('Picture4.png'), section: U10('Picture4.png'),
      tint: '#FFFFFFB3', coverTint: '#E2E2E280', coverText: '#2A2A2A', card: '#FFFFFFE6', cardText: '#2A2A2A', namesColor: '#A27349', guestColor: '#A27349',
      coverEmblem: { src: KIDS_KHITAN, width: '170px' },
      coverDecor: [{ src: U10('Picture2.png'), at: 'bottom', width: '100%' }],
      coupleArt: { src: KIDS_KHITAN, width: '200px' },
    },
  }),
  'khitanan-05': def({
    id: 'khitanan-05', name: 'Khitanan 05 — Hijau Sage',
    fonts: { eyebrow: 'poppins', title: 'cinzel', names: 'cinzel', body: 'poppins' },
    colors: { bg: '#F1F4EC', alt: '#FFFFFF', surface: '#FFFFFF', primary: '#69795A', onPrimary: '#FFFFFF', heading: '#4E613C', text: '#2A2A2A', dark: '#4E613C', darkText: '#FFFFFF', overlay: '#4E613C' },
    couple: 'text', uppercaseNames: true, titleWeight: 600,
    art: {
      cover: U10('Islamic-Wedding-4-scaled-1.jpg'), section: U10('Islamic-Wedding-1-scaled-1.jpg'),
      tint: '#FFFFFFC7', coverTint: '#4E613C8C', coverText: '#FFFFFF', card: '#FFFFFFE6', cardText: '#2A2A2A', namesColor: '#FFFFFF', guestColor: '#69795A',
      coverEmblem: { src: KIDS_KHITAN, width: '160px' },
      coverDecor: [{ src: U10('01-8.png'), at: 'bottom', width: '100%' }],
      coupleArt: { src: KIDS_KHITAN, width: '200px' },
    },
  }),
  'khitanan-06': def({
    id: 'khitanan-06', name: 'Khitanan 06 — Putih Emas',
    fonts: { eyebrow: 'inriaSerif', title: 'cinzel', names: 'cinzel', body: 'poppins' },
    colors: { bg: '#FFFFFF', alt: '#EEEEEE', surface: '#FFFFFF', primary: '#C28D51', onPrimary: '#FFFFFF', heading: '#A27349', text: '#2A2A2A', dark: '#7A5A2E', darkText: '#FFD79D', overlay: '#7A5A2E' },
    couple: 'text', uppercaseNames: true, titleWeight: 600,
    art: {
      cover: U10('02-scaled.png'), section: U10('02-scaled.png'),
      tint: '#FFFFFFCC', coverTint: '#EEEEEE66', coverText: '#2A2A2A', card: '#FFFFFFE6', cardText: '#2A2A2A', namesColor: '#C28D51', guestColor: '#A27349',
      coverEmblem: { src: KIDS_KHITAN, width: '160px' },
      coverDecor: [{ src: U10('01-1.png'), at: 'top', width: '100%' }],
      coupleArt: { src: KIDS_KHITAN, width: '200px' },
    },
  }),

  // ─── Aqiqah ────────────────────────────────────────────────────────────────
  'aqiqah-01': def({
    id: 'aqiqah-01', name: 'Aqiqah 01 — Peach',
    fonts: { eyebrow: 'inriaSerif', title: 'chonburi', names: 'chonburi', body: 'poppins' },
    colors: { bg: '#FFF0DF', alt: '#FFDDB5', surface: '#FFFFFF', primary: '#A3753F', onPrimary: '#FFFFFF', heading: '#41232F', text: '#41232F', dark: '#41232F', darkText: '#FFF0DF', overlay: '#41232F' },
    art: {
      cover: U10('01-1-scaled-1.jpg'), section: U10('01-1-scaled-1.jpg'),
      tint: '#FFF0DFD9', coverTint: '#FFF0DF99', coverText: '#41232F', card: '#FFFFFFCC', cardText: '#41232F', namesColor: '#A3753F', guestColor: '#A3753F',
      coverEmblem: { src: U10('02-11.png'), width: '150px' },
    },
  }),
  'aqiqah-02': def({
    id: 'aqiqah-02', name: 'Aqiqah 02 — Hijau Emas',
    fonts: { eyebrow: 'inriaSerif', title: 'cinzel', names: 'cinzel', body: 'poppins' },
    colors: { bg: '#162926', alt: '#1A3D3A', surface: '#1A3D3A', primary: '#DFB42C', onPrimary: '#162926', heading: '#DFB42C', text: '#FFFFFF', dark: '#0F1E1C', darkText: '#FFFFFF', overlay: '#0F1E1C' },
    uppercaseNames: true, titleWeight: 600,
    art: {
      cover: U10('02-scaled.png'), section: U10('02-scaled.png'),
      tint: '#162926E6', coverTint: '#162926B3', coverText: '#FFFFFF', card: '#FFFFFF14', cardText: '#FFFFFF', namesColor: '#DFB42C', guestColor: '#DFB42C',
      coverDecor: [{ src: U10('01-1-1.png'), at: 'top', width: '100%' }],
      coverEmblem: { src: U10('02-11.png'), width: '130px' },
    },
  }),

  // ─── Bridal Shower ─────────────────────────────────────────────────────────
  'bridal-shower': def({
    id: 'bridal-shower', name: 'Bridal Shower — Nude Emas',
    fonts: { eyebrow: 'inriaSerif', title: 'cinzel', names: 'imperial', body: 'poppins' },
    colors: { bg: '#FFEFE2', alt: '#DCD7D3', surface: '#FFFFFF', primary: '#B18A32', onPrimary: '#FFFFFF', heading: '#B18A32', text: '#2A2A2A', dark: '#4B3401', darkText: '#FFFFFF', overlay: '#4B3401' },
    art: {
      cover: U10('pexels-fadhil-wy-7476708.jpg'), section: U10('04-2-scaled.png'), alt: U10('03-1-scaled.png'),
      tint: '#FFFFFF33', coverTint: '#4B340199', coverText: '#FFFFFF', card: '#FFEFE2E6', cardText: '#2A2A2A', namesColor: '#FFFFFF', guestColor: '#B18A32',
      coverDecor: [
        { src: U10('01-7.png'), at: 'top-right', width: '62%', bleed: true },
        { src: U10('02-9.png'), at: 'bottom-left', width: '62%', bleed: true },
      ],
    },
  }),
}

export const EVENT_PRESET_IDS = Object.keys(EVENT_PRESETS)

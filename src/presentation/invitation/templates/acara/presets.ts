/**
 * Tema acara umum: seminar, rapat, kajian, kelulusan, reuni, wisuda, umroh, dll.
 * (grup "Tema Lainnya" di katalog aaprintech.com).
 *
 * Memakai komponen section Premium (`*_premium`) dengan cover 'art'. Warna, font, dan
 * gambar mengikuti demo masing-masing; gambar diambil langsung dari aaprintech.com.
 * File ini murni data (tanpa next/font) agar aman diimpor oleh seed.
 */
import type { PremiumPreset, PresetArt } from '../premium/presets'

const U10 = (file: string) => `https://aaprintech.com/wp-content/uploads/2025/10/${file}`

const base = {
  radius: 10,
  buttonRadius: 999,
  titleWeight: 400,
  ornament: 'none' as const,
  cover: 'art' as const,
  event: 'card' as const,
  couple: 'text' as PremiumPreset['couple'],
}

type Def = Omit<PremiumPreset, keyof typeof base | 'art'> & Partial<typeof base> & { art: PresetArt }
const def = (p: Def): PremiumPreset => ({ ...base, ...p })

export const ACARA_PRESETS: Record<string, PremiumPreset> = {
  'event-formal': def({
    id: 'event-formal', name: 'Event Formal — Ungu Malam',
    fonts: { eyebrow: 'poppins', title: 'play', names: 'play', body: 'poppins' },
    colors: { bg: '#201336', alt: '#170E25', surface: '#26183E', primary: '#FF9F29', onPrimary: '#190C2B', heading: '#FFFFFF', text: '#D9D4E2', dark: '#170E25', darkText: '#FFFFFF', overlay: '#170E25', button: '#FFAD0D', onButton: '#190C2B' },
    titleWeight: 700, radius: 20,
    art: {
      cover: U10('bg-2.jpg'), section: '', closing: U10('05.jpg'),
      tint: '#00000000', coverTint: '#20133699', coverText: '#FFFFFF', card: '#0000005E', cardText: '#FFFFFF', namesColor: '#FFFFFF', guestColor: '#FF9F29',
      coupleArt: { src: U10('04-2-1.png'), width: '260px' },
    },
  }),
  'event-01': def({
    id: 'event-01', name: 'Event 01 — Biru Konferensi',
    fonts: { eyebrow: 'inter', title: 'barlowSans', names: 'barlowSans', body: 'inter' },
    colors: { bg: '#FFFFFF', alt: '#F5F5F5', surface: '#FFFFFF', primary: '#196DE7', onPrimary: '#FFFFFF', heading: '#DE1E5D', text: '#383838', dark: '#28303A', darkText: '#FFFFFF', overlay: '#0049B4' },
    titleWeight: 700, radius: 4,
    art: {
      cover: U10('recource-speaker-conference-room.jpg'), section: '', closing: U10('nordwood-themes-kRNZiGKtz48-unsplash.jpg'),
      tint: '#00000000', coverTint: '#0F57C4CC', coverText: '#FFFFFF', card: '#FFFFFF', cardText: '#383838', namesColor: '#FFFFFF', guestColor: '#DE1E5D', labelColor: '#FFFFFF', closingNames: '#FFFFFF', closingTint: '#28303AB3',
    },
  }),
  'event-02': def({
    id: 'event-02', name: 'Event 02 — Navy Magenta',
    fonts: { eyebrow: 'barlow', title: 'barlow', names: 'barlow', body: 'barlow' },
    colors: { bg: '#131666', alt: '#0E1050', surface: '#1F2384', primary: '#F07BF5', onPrimary: '#131666', heading: '#FFFFFF', text: '#E6E7F5', dark: '#0A0B3A', darkText: '#FFFFFF', overlay: '#040A94', button: '#C31FC9', onButton: '#FFFFFF' },
    uppercaseNames: true, titleWeight: 600, radius: 2, buttonRadius: 2,
    art: {
      cover: U10('waiting-room-with-monitors.jpg'), section: '', closing: U10('tunnel-blue-stone-crystals-ice-cubes-3d-render.jpg'),
      tint: '#00000000', coverTint: '#040A5CC7', coverText: '#FFFFFF', card: '#FFFFFF1A', cardText: '#FFFFFF', namesColor: '#FFFFFF', guestColor: '#FFFFFF', navColor: '#C31FC9',
    },
  }),
  'kajian-islami': def({
    id: 'kajian-islami', name: 'Kajian Islami — Hijau Krem',
    fonts: { eyebrow: 'laila', title: 'cinzel', names: 'dafoe', body: 'laila' },
    colors: { bg: '#265957', alt: '#194442', surface: '#194442', primary: '#DDC698', onPrimary: '#113130', heading: '#FFECC5', text: '#FFF6E2', dark: '#113130', darkText: '#FFFFFF', overlay: '#194442' },
    art: {
      cover: U10('02-5-1.png'), section: U10('02-5-1.png'), closing: U10('02-5-1.png'),
      tint: '#265957F0', coverTint: '#F3F1E8E6', coverText: '#6B5C39', card: '#265957', cardText: '#FFFFFF', namesColor: '#80622A', guestColor: '#FFECC5', closingTint: '#113130E0', navColor: '#265957',
      coverEmblem: { src: U10('01-6-1.png'), width: '230px' },
      coupleArt: { src: U10('02-6-1.png'), width: '260px' },
    },
  }),
  'kantor-formal': def({
    id: 'kantor-formal', name: 'Kantor Formal — Ungu Cerah',
    fonts: { eyebrow: 'jost', title: 'jost', names: 'jost', body: 'hind' },
    colors: { bg: '#F2F2F2', alt: '#FFFFFF', surface: '#FFFFFF', primary: '#6C49C4', onPrimary: '#FFFFFF', heading: '#434242', text: '#4F4949', dark: '#333232', darkText: '#FFFFFF', overlay: '#6C49C4' },
    titleWeight: 600, radius: 14,
    art: {
      cover: '', section: '', closing: U10('1-1.jpg'),
      tint: '#00000000', coverTint: '#F2F2F2', coverText: '#434242', card: '#FFFFFF', cardText: '#4F4949', namesColor: '#6C49C4', guestColor: '#6C49C4', closingNames: '#FFFFFF', closingTint: '#333232B3',
      coverEmblem: { src: U10('Desain-tanpa-judul.png'), width: '240px' },
      coupleArt: { src: U10('Desain-tanpa-judul.png'), width: '240px' },
    },
  }),
  'kelulusan-sekolah': def({
    id: 'kelulusan-sekolah', name: 'Kelulusan Sekolah — Hijau Zaitun',
    fonts: { eyebrow: 'inriaSerif', title: 'chonburi', names: 'chonburi', body: 'inriaSans' },
    colors: { bg: '#5C7545', alt: '#4E613C', surface: '#4E613C', primary: '#FFD019', onPrimary: '#313A10', heading: '#FFFFFF', text: '#FFFFFF', dark: '#36451F', darkText: '#FFFFFF', overlay: '#48531C', button: '#36451F', onButton: '#FFFFFF' },
    radius: 2, buttonRadius: 0,
    art: {
      cover: U10('pexels-idriss-meliani-2982449.jpg'), section: '', closing: U10('pexels-idriss-meliani-2982449.jpg'),
      tint: '#00000000', coverTint: '#4E613CB3', coverText: '#FFFFFF', card: '#E5EBDFF2', cardText: '#313A10', namesColor: '#FFFFFF', guestColor: '#313A10', navColor: '#48531C', closingTint: '#36451FB3',
    },
  }),
  'pengukuhan-guru-besar': def({
    id: 'pengukuhan-guru-besar', name: 'Pengukuhan Guru Besar — Ungu Akademik',
    fonts: { eyebrow: 'poppins', title: 'poppins', names: 'poppins', body: 'poppins' },
    colors: { bg: '#F4F4F4', alt: '#FFFFFF', surface: '#FFFFFF', primary: '#5632ED', onPrimary: '#FFFFFF', heading: '#1B0751', text: '#140342', dark: '#1C1C1D', darkText: '#FFFFFF', overlay: '#1F1F1F' },
    titleWeight: 600,
    art: {
      cover: U10('pexels-pixabay-159775.jpg'), section: '', closing: U10('pexels-pixabay-256541.jpg'),
      tint: '#00000000', coverTint: '#1F1F1FBF', coverText: '#FFFFFF', card: '#00000066', cardText: '#FFFFFF', namesColor: '#FFFFFF', guestColor: '#00FF84', closingNames: '#FFFFFF', closingTint: '#1C1C1DB3',
      coupleArt: { src: U10('08-2.png'), width: '240px' },
    },
  }),
  'rapat-formal': def({
    id: 'rapat-formal', name: 'Rapat Formal — Abu Kuning',
    fonts: { eyebrow: 'inter', title: 'montserrat', names: 'montserrat', body: 'inter' },
    colors: { bg: '#FFFFFF', alt: '#F2F2F2', surface: '#FDFDFD', primary: '#C58A12', onPrimary: '#FFFFFF', heading: '#3C4048', text: '#323232', dark: '#333232', darkText: '#FFFFFF', overlay: '#323232', button: '#FEC854', onButton: '#323232' },
    titleWeight: 600, radius: 6, buttonRadius: 0,
    art: {
      cover: U10('pexels-kindel-media-7651709.jpg'), section: '', closing: U10('bg-7.jpg'),
      tint: '#00000000', coverTint: '#323232BF', coverText: '#FFFFFF', card: '#FFFFFF1F', cardText: '#FFFFFF', namesColor: '#FFFFFF', guestColor: '#FEC854', closingNames: '#FEC854',
    },
  }),
  reuni: def({
    id: 'reuni', name: 'Reuni — Tosca Nostalgia',
    fonts: { eyebrow: 'inriaSerif', title: 'oranienbaum', names: 'dafoe', body: 'inriaSans' },
    colors: { bg: '#E3EFEF', alt: '#BFDADE', surface: '#FFFFFF', primary: '#396D6D', onPrimary: '#FFFFFF', heading: '#A87700', text: '#4F4B4B', dark: '#396D6D', darkText: '#FFFFFF', overlay: '#396D6D' },
    radius: 4, buttonRadius: 0,
    art: {
      cover: U10('pexels-emily-ranquist-1205651.jpg'), section: '', closing: U10('pexels-emily-ranquist-1205651.jpg'),
      tint: '#00000000', coverTint: '#396D6DB3', coverText: '#FFFFFF', card: '#FFFFFFE6', cardText: '#4F4B4B', namesColor: '#FFFFFF', guestColor: '#396D6D', labelColor: '#FFFFFF', closingNames: '#FFFFFF', closingTint: '#2C5858CC',
    },
  }),
  walimatussafar: def({
    id: 'walimatussafar', name: 'Walimatussafar — Hijau Umroh',
    fonts: { eyebrow: 'imperial', title: 'berkshire', names: 'berkshire', body: 'laila' },
    colors: { bg: '#ECECEC', alt: '#E1E6D8', surface: '#FFFFFF', primary: '#687954', onPrimary: '#FFFFFF', heading: '#415628', text: '#414141', dark: '#415628', darkText: '#FFFFFF', overlay: '#415628' },
    art: {
      cover: U10('02-14.png'), section: U10('05.png'), closing: U10('03-8.png'),
      tint: '#ECECECB3', coverTint: '#6A7B5533', coverText: '#415628', card: '#415628CC', cardText: '#FFFFFF', namesColor: '#415628', guestColor: '#FFD27A', closingNames: '#F7C45A', closingTint: '#415628CC',
      coverEmblem: { src: U10('04-3.png'), width: '220px' },
    },
  }),
  'wisuda-kampus': def({
    id: 'wisuda-kampus', name: 'Wisuda Kampus — Krem Emas',
    fonts: { eyebrow: 'inriaSerif', title: 'abril', names: 'abril', body: 'inriaSerif' },
    colors: { bg: '#F2EDE7', alt: '#FFFFFF', surface: '#FFFFFF', primary: '#94691B', onPrimary: '#FFFFFF', heading: '#94691B', text: '#181818', dark: '#4A3510', darkText: '#FFFFFF', overlay: '#4A3510' },
    radius: 4, buttonRadius: 0,
    art: {
      cover: U10('01-2.jpg'), section: '', closing: U10('01-2.jpg'),
      tint: '#00000000', coverTint: '#F2EDE780', coverText: '#181818', card: '#FFFFFFD9', cardText: '#181818', namesColor: '#94691B', guestColor: '#94691B', closingNames: '#E9C98A', closingTint: '#4A3510CC',
    },
  }),
  'wisuda-mahasiswa': def({
    id: 'wisuda-mahasiswa', name: 'Wisuda Mahasiswa — Hitam Gading',
    fonts: { eyebrow: 'luxurious', title: 'belleza', names: 'belleza', body: 'belleza' },
    colors: { bg: '#232427', alt: '#1D1E20', surface: '#2C2D31', primary: '#FFF5E6', onPrimary: '#232427', heading: '#FFF5E6', text: '#EFE6D8', dark: '#161719', darkText: '#FFF5E6', overlay: '#000000' },
    couple: 'arch', radius: 4, buttonRadius: 0,
    art: {
      cover: U10('pexels-wildan-zainul-faki-3790492.jpg'), section: '', closing: U10('pexels-wildan-zainul-faki-3790492.jpg'),
      tint: '#00000000', coverTint: '#000000A6', coverText: '#FFF5E6', card: '#00000066', cardText: '#FFF5E6', namesColor: '#FFF5E6', guestColor: '#FFF5E6', navColor: '#232427',
    },
  }),
}

export const ACARA_PRESET_IDS = Object.keys(ACARA_PRESETS)

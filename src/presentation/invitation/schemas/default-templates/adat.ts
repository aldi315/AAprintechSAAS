/**
 * DEFAULT TEMPLATES — Tema Adat (Bali, Banjar, Batak, Betawi, Bugis, Jawa,
 * Jawa Batik, Kalimantan, Minang, Papua, Sunda)
 *
 * Memakai section `*_premium` dengan preset Adat (templates/adat/presets.ts).
 * Teks, salam & lagu mengikuti demo Tema Adat di aaprintech.com.
 * Dipakai oleh prisma/seed.ts.
 */
import { ADAT_PRESETS, ADAT_PRESET_IDS } from '@/presentation/invitation/templates/adat/presets'
import { buildArtSchema, LUXURY_BASE, type Overrides } from './luxury'

/** Teks bersama semua tema Adat — dasar dari Luxury, dengan salam umum */
const ADAT_BASE: Overrides = {
  ...LUXURY_BASE,
  cover: { ...LUXURY_BASE.cover, label: 'Wedding Invitation', greeting: 'Kepada Yth. Bpk / Ibu / Saudara/i' },
  couple: { ...LUXURY_BASE.couple, salam: "Assalamu'alaikum Warahmatullahi Wabarakatuh" },
  closing: { ...LUXURY_BASE.closing, salam: "Wassalamu'alaikum Warahmatullahi Wabarakatuh" },
}

const NETRAL: Overrides = {
  couple: { salam: 'Salam Sejahtera', intro: 'Dengan penuh sukacita, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk hadir pada acara pernikahan kami:' },
  closing: { salam: 'Tuhan Memberkati' },
}

const GETTING_MARRIED: Overrides['cover'] = {
  label: 'We Are Getting Married',
  tagline: 'Kami akan menikah, dan kami ingin Anda menjadi bagian dari hari istimewa kami!',
}

const ADAT_TEXT_OVERRIDES: Record<string, Overrides> = {
  'adat-bali': {
    cover: { label: 'Undangan Upacara Manusa Yadnya Pawiwahan', tagline: '' },
    couple: {
      salam: 'Om Swastyastu',
      intro: 'Atas Asung Kertha Wara Nugraha Ida Sang Hyang Widhi Wasa/Tuhan Yang Maha Esa, perkenankan kami mengundang Bapak/Ibu/Saudara/i, pada Resepsi Pawiwahan (Pernikahan) putra-putri kami:',
    },
    quote: {
      quote: 'Grbhnāmi te saubhagatvāya hastam, Mayā patyā jaradastir yathāsah, Bhago aryamā savitā puramdhir, Mahyam tvādurgārhapatyāya devāh.',
      source: 'Rgveda : X.85.36',
    },
    event: { title: 'Wedding Event' },
    closing: { salam: 'Om Santih Santih Santih Om' },
  },
  'adat-banjar': { cover: GETTING_MARRIED, gallery: { titleTop: 'Gallery', title: 'Our Moments' } },
  'adat-batak': {
    ...NETRAL,
    cover: { greeting: 'Kepada Bapak / Ibu / Saudara/i' },
  },
  'adat-betawi': {
    cover: { label: 'Undangan Pernikahan', tagline: '', greeting: 'Kepada Bapak / Ibu / Saudara/i' },
    story: { titleTop: '', title: 'Our Love Story' },
    storyEnabled: true,
  },
  'adat-bugis': { cover: GETTING_MARRIED },
  'adat-jawa': {
    cover: { tagline: 'We invite you to celebrate our wedding.', buttonText: 'Open Invitation' },
  },
  'adat-jawa-batik': {
    cover: { tagline: 'We invite you to celebrate our wedding.', buttonText: 'Open Invitation' },
    story: { titleTop: '', title: 'Our Love Story' },
    storyEnabled: true,
  },
  'adat-kalimantan': { cover: GETTING_MARRIED },
  'adat-minang': {
    cover: { label: 'Happy Wedding', tagline: "We're Invited You — Save The Date" },
    event: { titleTop: '', title: 'Save The Date' },
  },
  'adat-papua': {
    ...NETRAL,
    cover: { greeting: 'Yth Bapak/Ibu/Saudara/i' },
    quote: { quote: 'Doubt thou the stars are fire; Doubt that the sun doth move; Doubt truth to be a liar; But never doubt I love.', source: 'William Shakespeare' },
    gallery: { titleTop: 'Our', title: 'Gallery' },
  },
  'adat-sunda': {
    cover: { greeting: 'Yth Bapak/Ibu/Saudara/i' },
    story: { titleTop: '', title: 'Our Love Story' },
    storyEnabled: true,
  },
}

/** Lagu latar sesuai demo (Cloudinary milik aaprintech) */
const SONG = (name: string, v = '1716177324') => `https://res.cloudinary.com/doh2yuweq/video/upload/v${v}/Audio%20Luxee/${name}.mp3`
const ADAT_MUSIC: Record<string, string> = {
  'adat-bali': SONG('Piano%20Eternal%20Love%20Harmony%205'),
  'adat-banjar': SONG('Piano%20Endless%20Romance%202'),
  'adat-batak': SONG('Piano%20Endless%20Romance%201', '1716177325'),
  'adat-betawi': SONG('Piano%20Beloved%20Soul%203'),
  'adat-bugis': SONG('Jazz%20Symphony%20of%20Love%201'),
  'adat-jawa': SONG('Classical%20True%20Love%203'),
  'adat-jawa-batik': SONG('Piano%20Eternal%20Love%20Harmony%205'),
  'adat-kalimantan': SONG('Piano%20Endless%20Romance%202'),
  'adat-minang': SONG('Piano%20Endless%20Romance%201', '1716177325'),
  'adat-papua': SONG('Piano%20Beloved%20Soul%203'),
  'adat-sunda': SONG('Jazz%20Symphony%20of%20Love%201'),
}

/** Gambar pratinjau katalog dari aaprintech.com */
const PREVIEW_FILES: Record<string, string> = {
  'adat-bali': 'bali.jpg',
  'adat-banjar': 'banjar.jpg',
  'adat-batak': 'barak.jpg',
  'adat-betawi': 'betawi.jpg',
  'adat-bugis': 'bugis.jpg',
  'adat-jawa': 'jawa.jpg',
  'adat-jawa-batik': 'jawa-batik.jpg',
  'adat-kalimantan': 'kalimantan.jpg',
  'adat-minang': 'minang.jpg',
  'adat-papua': 'papua.jpg',
  'adat-sunda': 'sunda.jpg',
}

const TEMPLATE_NAMES: Record<string, string> = {
  'adat-jawa-batik': 'Adat Jawa Batik',
}

export function buildAdatSchema(presetId: string) {
  const preset = ADAT_PRESETS[presetId] ?? ADAT_PRESETS['adat-bali']
  return buildArtSchema({
    preset,
    index: Math.max(0, ADAT_PRESET_IDS.indexOf(preset.id)),
    shared: ADAT_BASE,
    overrides: ADAT_TEXT_OVERRIDES[preset.id] ?? {},
    musicUrl: ADAT_MUSIC[preset.id],
    idSuffix: preset.id.replace('adat-', 'a-'),
  })
}

/** Nama demo, mis. "Adat Bali", "Adat Jawa Batik" */
const adatName = (id: string) =>
  TEMPLATE_NAMES[id] ?? `Adat ${id.replace('adat-', '').replace(/(^|-)(\w)/g, (_, sep, ch) => `${sep ? ' ' : ''}${ch.toUpperCase()}`)}`

/** Daftar Tema Adat untuk seed: nama, harga, schema & gambar pratinjau */
export const ADAT_TEMPLATES = ADAT_PRESET_IDS.map((id, index) => ({
  presetId: id,
  index,
  name: adatName(id),
  price: 75000,
  schema: buildAdatSchema(id),
  previewImage: `https://aaprintech.com/wp-content/uploads/2026/04/${PREVIEW_FILES[id]}`,
}))

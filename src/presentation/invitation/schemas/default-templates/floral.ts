/**
 * DEFAULT TEMPLATES — Tema Floral (Floral 01, 03, 05, 06, 07, 08, 09, 10)
 *
 * Memakai section `*_premium` dengan preset Floral (templates/floral/presets.ts).
 * Teks & lagu mengikuti demo Tema Floral di aaprintech.com.
 * Dipakai oleh prisma/seed.ts.
 */
import { FLORAL_PRESETS, FLORAL_PRESET_IDS } from '@/presentation/invitation/templates/floral/presets'
import { buildArtSchema, LUXURY_BASE, type Overrides } from './luxury'

/** Teks bersama semua tema Floral */
const FLORAL_BASE: Overrides = {
  ...LUXURY_BASE,
  cover: { ...LUXURY_BASE.cover, label: 'Wedding Invitation', greeting: 'Kepada Yth. Bpk / Ibu / Saudara/i' },
  couple: { ...LUXURY_BASE.couple, salam: "Assalamu'alaikum Warahmatullahi Wabarakatuh" },
  closing: { ...LUXURY_BASE.closing, salam: "Wassalamu'alaikum Warahmatullahi Wabarakatuh" },
}

const LOVE_STORY: Overrides = { story: { titleTop: 'Our', title: 'Love Story' }, storyEnabled: true }

const FLORAL_TEXT_OVERRIDES: Record<string, Overrides> = {
  'floral-01': { ...LOVE_STORY, gallery: { titleTop: 'Our', title: 'Moments' } },
  'floral-03': { cover: { label: 'Groom & Bride' }, event: { title: 'Wedding Day' } },
  'floral-05': { cover: { label: 'Undangan Pernikahan', tagline: '', greeting: 'Kepada Bapak / Ibu / Saudara/i' } },
  'floral-06': { cover: { label: 'The Wedding Of' }, rsvp: { title: 'Reservation' } },
  'floral-07': { ...LOVE_STORY, cover: { label: 'We Invite You To', tagline: '' }, gallery: { titleTop: 'Our', title: 'Gallery' } },
  'floral-08': {
    ...LOVE_STORY,
    cover: { label: 'The Wedding Of', tagline: '', greeting: 'Yth Bapak/Ibu/Saudara/i', note: 'Kami akan menikah, dan kami ingin Anda menjadi bagian dari hari istimewa kami!' },
    event: { title: 'Wedding Day' },
  },
  'floral-09': { cover: { label: 'Undangan Pernikahan', tagline: '' }, gallery: { titleTop: 'Our', title: 'Moments' }, rsvp: { title: 'Wishes' } },
  'floral-10': { gallery: { titleTop: '', title: 'Gallery' } },
}

/** Lagu latar sesuai demo (Cloudinary milik aaprintech) */
const SONG = (name: string, v = '1716177324') => `https://res.cloudinary.com/doh2yuweq/video/upload/v${v}/Audio%20Luxee/${name}.mp3`
const FLORAL_MUSIC: Record<string, string> = {
  'floral-01': SONG('Piano%20Eternal%20Love%20Harmony%205'),
  'floral-03': SONG('Piano%20Endless%20Romance%201', '1716177325'),
  'floral-05': SONG('Jazz%20Symphony%20of%20Love%201'),
  'floral-06': SONG('Classical%20True%20Love%203'),
  'floral-07': SONG('Piano%20Eternal%20Love%20Harmony%205'),
  'floral-08': SONG('Piano%20Endless%20Romance%202'),
  'floral-09': SONG('Piano%20Endless%20Romance%201', '1716177325'),
  'floral-10': SONG('Piano%20Beloved%20Soul%203'),
}

export function buildFloralSchema(presetId: string) {
  const preset = FLORAL_PRESETS[presetId] ?? FLORAL_PRESETS['floral-01']
  return buildArtSchema({
    preset,
    index: Math.max(0, FLORAL_PRESET_IDS.indexOf(preset.id)),
    shared: FLORAL_BASE,
    overrides: FLORAL_TEXT_OVERRIDES[preset.id] ?? {},
    musicUrl: FLORAL_MUSIC[preset.id],
    idSuffix: preset.id.replace('floral-', 'f'),
  })
}

/** Nama template Floral bernomor, mis. "Floral 01" — beda dari template lama "Floral Garden" */
export const isFloralTemplateName = (name: string) => /^Floral \d{2}$/.test(name)

/** Daftar Tema Floral untuk seed: nama, harga, schema & gambar pratinjau */
export const FLORAL_TEMPLATES = FLORAL_PRESET_IDS.map((id, index) => {
  const num = id.replace('floral-', '')
  return {
    presetId: id,
    index,
    name: `Floral ${num}`,
    price: 85000,
    schema: buildFloralSchema(id),
    previewImage: `https://aaprintech.com/wp-content/uploads/2025/10/Mockup-AAprintech-Floral-${num}.jpg`,
  }
})

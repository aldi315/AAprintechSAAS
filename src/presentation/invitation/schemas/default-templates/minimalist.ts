/**
 * DEFAULT TEMPLATES — Tema Minimalist (Minimalist 01–10)
 *
 * Memakai section `*_premium` dengan preset Minimalist
 * (templates/minimalist/presets.ts). Teks & lagu mengikuti demo Tema Minimalist
 * di aaprintech.com. Dipakai oleh prisma/seed.ts.
 */
import { MINIMALIST_PRESETS, MINIMALIST_PRESET_IDS } from '@/presentation/invitation/templates/minimalist/presets'
import { buildArtSchema, LUXURY_BASE, type Overrides } from './luxury'

/** Teks bersama semua tema Minimalist */
const MINIMALIST_BASE: Overrides = {
  ...LUXURY_BASE,
  cover: { ...LUXURY_BASE.cover, label: 'The Wedding Of', greeting: 'Kepada Yth. Bpk / Ibu / Saudara/i' },
  couple: { ...LUXURY_BASE.couple, salam: "Assalamu'alaikum Warahmatullahi Wabarakatuh" },
  closing: { ...LUXURY_BASE.closing, salam: "Wassalamu'alaikum Warahmatullahi Wabarakatuh" },
}

const LOVE_STORY: Overrides = { story: { titleTop: 'Our', title: 'Love Story' }, storyEnabled: true }

const MINIMALIST_TEXT_OVERRIDES: Record<string, Overrides> = {
  'minimalist-01': { cover: { label: 'Wedding Invitation', tagline: '' }, event: { title: 'Wedding Day' } },
  'minimalist-02': { ...LOVE_STORY, cover: { label: 'Save The Date' } },
  'minimalist-03': { cover: { label: 'Wedding Invitation' } },
  'minimalist-04': { cover: { label: 'Wedding Invitation', tagline: '' }, gallery: { titleTop: 'Our', title: 'Gallery' } },
  'minimalist-05': { ...LOVE_STORY, cover: { label: 'Undangan Pernikahan', tagline: '' } },
  'minimalist-06': { cover: { label: 'The Wedding Of' } },
  'minimalist-07': { ...LOVE_STORY, cover: { label: 'Wedding Invitation', tagline: '' } },
  'minimalist-08': { cover: { label: 'The Wedding Of', tagline: '' }, rsvp: { title: 'Wishes' } },
  'minimalist-09': { cover: { label: 'Wedding Invitation' }, gallery: { titleTop: 'Our', title: 'Moments' } },
  'minimalist-10': { ...LOVE_STORY, cover: { label: 'Wedding Announcement', tagline: '' } },
}

/** Lagu latar sesuai demo (Cloudinary milik aaprintech). Minimalist 01 di demo memakai
 * lagu komersial, jadi diganti musik piano bebas yang sama dengan tema lain. */
const SONG = (name: string, v = '1716177324') => `https://res.cloudinary.com/doh2yuweq/video/upload/v${v}/Audio%20Luxee/${name}.mp3`
const MINIMALIST_MUSIC: Record<string, string> = {
  'minimalist-01': SONG('Piano%20Eternal%20Love%20Harmony%205'),
  'minimalist-02': SONG('Piano%20Beloved%20Soul%203'),
  'minimalist-03': SONG('Jazz%20Symphony%20of%20Love%201'),
  'minimalist-04': SONG('Classical%20True%20Love%203'),
  'minimalist-05': SONG('Piano%20Eternal%20Love%20Harmony%205'),
  'minimalist-06': SONG('Piano%20Endless%20Romance%202'),
  'minimalist-07': SONG('Piano%20Endless%20Romance%201', '1716177325'),
  'minimalist-08': SONG('Piano%20Beloved%20Soul%203'),
  'minimalist-09': SONG('Jazz%20Symphony%20of%20Love%201'),
  'minimalist-10': SONG('Classical%20True%20Love%203'),
}

export function buildMinimalistSchema(presetId: string) {
  const preset = MINIMALIST_PRESETS[presetId] ?? MINIMALIST_PRESETS['minimalist-01']
  return buildArtSchema({
    preset,
    index: Math.max(0, MINIMALIST_PRESET_IDS.indexOf(preset.id)),
    shared: MINIMALIST_BASE,
    overrides: MINIMALIST_TEXT_OVERRIDES[preset.id] ?? {},
    musicUrl: MINIMALIST_MUSIC[preset.id],
    idSuffix: preset.id.replace('minimalist-', 'm'),
  })
}

/** Nama template Minimalist bernomor, mis. "Minimalist 01" — beda dari template lama "Modern Minimalist" */
export const isMinimalistTemplateName = (name: string) => /^Minimalist \d{2}$/.test(name)

/** Daftar Tema Minimalist untuk seed: nama, harga, schema & gambar pratinjau */
export const MINIMALIST_TEMPLATES = MINIMALIST_PRESET_IDS.map((id, index) => {
  const num = id.replace('minimalist-', '')
  return {
    presetId: id,
    index,
    name: `Minimalist ${num}`,
    price: 85000,
    schema: buildMinimalistSchema(id),
    previewImage: `https://aaprintech.com/wp-content/uploads/2025/10/AAprintech_Minimalist_${num}.png`,
  }
})

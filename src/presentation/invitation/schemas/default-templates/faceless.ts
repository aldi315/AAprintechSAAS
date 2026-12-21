/**
 * DEFAULT TEMPLATES — Tema Tanpa Foto / Faceless (Faceless 01–05)
 *
 * Memakai section `*_premium` dengan preset Faceless
 * (templates/faceless/presets.ts): mempelai tanpa foto & galeri dimatikan.
 * Dipakai oleh prisma/seed.ts.
 */
import { FACELESS_PRESETS, FACELESS_PRESET_IDS } from '@/presentation/invitation/templates/faceless/presets'
import { buildArtSchema, LUXURY_BASE, type Overrides } from './luxury'

/** Teks bersama semua tema Faceless; galeri dimatikan karena tema tanpa foto */
const FACELESS_BASE: Overrides = {
  ...LUXURY_BASE,
  galleryEnabled: false,
  cover: { ...LUXURY_BASE.cover, label: 'The Wedding Of', greeting: 'Kepada Yth. Bpk / Ibu / Saudara/i' },
  couple: { ...LUXURY_BASE.couple, salam: "Assalamu'alaikum Warahmatullahi Wabarakatuh", groomImage: '', brideImage: '' },
  closing: { ...LUXURY_BASE.closing, salam: "Wassalamu'alaikum Warahmatullahi Wabarakatuh" },
}

const FACELESS_TEXT_OVERRIDES: Record<string, Overrides> = {
  'faceless-01': { cover: { label: 'Walimatul Ursy' } },
  'faceless-02': { cover: { label: 'The Wedding Of' } },
  'faceless-03': { cover: { label: 'Wedding Invitation' } },
  'faceless-04': { cover: { label: 'Undangan Pernikahan', tagline: '' } },
  'faceless-05': { cover: { label: 'The Wedding Of', tagline: '' } },
}

/** Demo aaprintech memakai lagu/nasyid berhak cipta; diganti musik piano bebas di Cloudinary aaprintech */
const SONG = (name: string, v = '1716177324') => `https://res.cloudinary.com/doh2yuweq/video/upload/v${v}/Audio%20Luxee/${name}.mp3`
const FACELESS_MUSIC: Record<string, string> = {
  'faceless-01': SONG('Classical%20True%20Love%203'),
  'faceless-02': SONG('Piano%20Beloved%20Soul%203'),
  'faceless-03': SONG('Piano%20Endless%20Romance%202'),
  'faceless-04': SONG('Piano%20Eternal%20Love%20Harmony%205'),
  'faceless-05': SONG('Jazz%20Symphony%20of%20Love%201'),
}

/** Gambar pratinjau katalog Tanpa Foto */
const FACELESS_PREVIEW: Record<string, string> = {
  'faceless-01': 'https://aaprintech.com/wp-content/uploads/2025/03/UNWEB.png',
  'faceless-02': 'https://aaprintech.com/wp-content/uploads/2025/03/2-2.png',
  'faceless-03': 'https://aaprintech.com/wp-content/uploads/2025/03/3.png',
  'faceless-04': 'https://aaprintech.com/wp-content/uploads/2025/03/4.png',
  'faceless-05': 'https://aaprintech.com/wp-content/uploads/2025/09/UNWEB.jpg',
}

export function buildFacelessSchema(presetId: string) {
  const preset = FACELESS_PRESETS[presetId] ?? FACELESS_PRESETS['faceless-01']
  return buildArtSchema({
    preset,
    index: Math.max(0, FACELESS_PRESET_IDS.indexOf(preset.id)),
    shared: FACELESS_BASE,
    overrides: { galleryEnabled: false, ...FACELESS_TEXT_OVERRIDES[preset.id] },
    musicUrl: FACELESS_MUSIC[preset.id],
    idSuffix: preset.id.replace('faceless-', 'fl'),
  })
}

/** Nama template Faceless bernomor, mis. "Faceless 01" */
export const isFacelessTemplateName = (name: string) => /^Faceless \d{2}$/.test(name)

/** Daftar Tema Faceless untuk seed: nama, harga, schema & gambar pratinjau */
export const FACELESS_TEMPLATES = FACELESS_PRESET_IDS.map((id, index) => ({
  presetId: id,
  index,
  name: `Faceless ${id.replace('faceless-', '')}`,
  price: 20000,
  schema: buildFacelessSchema(id),
  previewImage: FACELESS_PREVIEW[id],
}))

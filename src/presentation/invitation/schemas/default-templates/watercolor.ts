/**
 * DEFAULT TEMPLATES — Watercolor 01–04 & Elegant 01 (grup "Tema Lainnya")
 *
 * Memakai section `*_premium` dengan preset Watercolor
 * (templates/watercolor/presets.ts). Teks & lagu mengikuti demo di aaprintech.com.
 * Dipakai oleh prisma/seed.ts.
 */
import { WATERCOLOR_PRESETS, WATERCOLOR_PRESET_IDS } from '@/presentation/invitation/templates/watercolor/presets'
import { buildArtSchema, LUXURY_BASE, type Overrides } from './luxury'

const WATERCOLOR_BASE: Overrides = {
  ...LUXURY_BASE,
  cover: { ...LUXURY_BASE.cover, label: 'The Wedding Of', greeting: 'Kepada Yth. Bpk / Ibu / Saudara/i' },
  couple: { ...LUXURY_BASE.couple, salam: "Assalamu'alaikum Warahmatullahi Wabarakatuh" },
  closing: { ...LUXURY_BASE.closing, salam: "Wassalamu'alaikum Warahmatullahi Wabarakatuh" },
}

const LOVE_STORY: Overrides = { story: { titleTop: 'Our', title: 'Love Story' }, storyEnabled: true }

const WATERCOLOR_TEXT_OVERRIDES: Record<string, Overrides> = {
  'watercolor-01': { ...LOVE_STORY, cover: { label: 'Save The Date' } },
  'watercolor-02': { cover: { label: 'The Wedding Of' }, couple: { title: 'Pasangan Mempelai' } },
  'watercolor-03': { cover: { label: 'The Wedding Of' } },
  'watercolor-04': { ...LOVE_STORY, cover: { label: 'We Invite You To Celebrate Our Wedding', tagline: '' } },
  'elegant-01': { cover: { label: 'You Are Invited', tagline: '' } },
}

const SONG = (name: string, v = '1716177324') => `https://res.cloudinary.com/doh2yuweq/video/upload/v${v}/Audio%20Luxee/${name}.mp3`
const WATERCOLOR_MUSIC: Record<string, string> = {
  'watercolor-01': SONG('Piano%20Endless%20Romance%201', '1716177325'),
  'watercolor-02': SONG('Jazz%20Symphony%20of%20Love%201'),
  'watercolor-03': SONG('Piano%20Beloved%20Soul%203'),
  'watercolor-04': SONG('Jazz%20Symphony%20of%20Love%201'),
  'elegant-01': SONG('Piano%20Eternal%20Love%20Harmony%205'),
}

const WATERCOLOR_PREVIEW: Record<string, string> = {
  'watercolor-01': 'watercolor-01-e1759891802717.webp',
  'watercolor-02': 'watercolor-02-e1759891609971.webp',
  'watercolor-03': 'watercolor-03-e1759891618856.webp',
  'watercolor-04': 'watercolor-04-e1759891627238.webp',
  'elegant-01': 'elegant-e1759891678661.webp',
}

export function buildWatercolorSchema(presetId: string) {
  const preset = WATERCOLOR_PRESETS[presetId] ?? WATERCOLOR_PRESETS['watercolor-01']
  return buildArtSchema({
    preset,
    index: Math.max(0, WATERCOLOR_PRESET_IDS.indexOf(preset.id)),
    shared: WATERCOLOR_BASE,
    overrides: WATERCOLOR_TEXT_OVERRIDES[preset.id] ?? {},
    musicUrl: WATERCOLOR_MUSIC[preset.id],
    idSuffix: preset.id.replace('watercolor-', 'wc').replace('elegant-', 'el'),
  })
}

/** Nama template grup ini, mis. "Watercolor 01" / "Elegant 01" */
export const isWatercolorTemplateName = (name: string) => /^(Watercolor|Elegant) \d{2}$/.test(name)

/** Daftar tema untuk seed: nama, kategori, harga, schema & gambar pratinjau */
export const WATERCOLOR_TEMPLATES = WATERCOLOR_PRESET_IDS.map((id, index) => {
  const [family, num] = id.split('-')
  return {
    presetId: id,
    index,
    name: `${family === 'elegant' ? 'Elegant' : 'Watercolor'} ${num}`,
    category: family === 'elegant' ? 'Elegant' : 'Watercolor',
    price: 65000,
    schema: buildWatercolorSchema(id),
    previewImage: `https://aaprintech.com/wp-content/uploads/2025/10/${WATERCOLOR_PREVIEW[id]}`,
  }
})

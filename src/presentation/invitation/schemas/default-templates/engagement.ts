/**
 * DEFAULT TEMPLATES — Engagement 01–04 & Anniversary 01–02 (grup "Tema Lainnya")
 *
 * Acara pasangan selain pernikahan: lamaran & ulang tahun pernikahan. Memakai
 * section `*_premium` dengan preset di templates/engagement/presets.ts; hanya
 * teksnya yang disesuaikan. Dipakai oleh prisma/seed.ts.
 */
import { ENGAGEMENT_PRESETS, ENGAGEMENT_PRESET_IDS } from '@/presentation/invitation/templates/engagement/presets'
import { buildArtSchema, LUXURY_BASE, type Overrides } from './luxury'

const SALAM = {
  couple: { salam: "Assalamu'alaikum Warahmatullahi Wabarakatuh" },
  closing: { salam: "Wassalamu'alaikum Warahmatullahi Wabarakatuh" },
}

/** Teks bersama acara lamaran */
const ENGAGEMENT_BASE: Overrides = {
  ...LUXURY_BASE,
  cover: { ...LUXURY_BASE.cover, label: 'The Engagement Of', tagline: "You're Invited To Our Engagement", greeting: 'Kepada Yth. Bapak / Ibu / Saudara/i', note: "You're invited to our wedding engagement." },
  couple: { ...LUXURY_BASE.couple, ...SALAM.couple, intro: 'Tanpa mengurangi rasa hormat, kami bermaksud mengundang Bapak / Ibu / Saudara/i untuk menghadiri acara lamaran kami.', title: 'Calon Mempelai' },
  event: { ...LUXURY_BASE.event, title: 'Acara Lamaran' },
  closing: { ...LUXURY_BASE.closing, ...SALAM.closing, signature: 'Kami Yang Berbahagia, Keluarga Besar Kedua Calon Mempelai' },
}

/** Teks bersama acara ulang tahun pernikahan */
const ANNIVERSARY_BASE: Overrides = {
  ...LUXURY_BASE,
  cover: { ...LUXURY_BASE.cover, label: 'Wedding Anniversary', tagline: 'We Invite You To Celebrate Our Anniversary', greeting: 'Kepada Yth. Bapak / Ibu / Saudara/i', note: "You're invited to our wedding anniversary." },
  couple: { ...LUXURY_BASE.couple, ...SALAM.couple, intro: 'Tanpa mengurangi rasa hormat, kami bermaksud mengundang Bapak / Ibu / Saudara/i untuk merayakan ulang tahun pernikahan kami.', title: 'Happy Couple' },
  event: { ...LUXURY_BASE.event, title: 'Anniversary Celebration' },
  quote: { ...LUXURY_BASE.quote, quote: 'Marrying you was the smartest thing I ever did.', source: '' },
  gift: { ...LUXURY_BASE.gift, title: 'Kado Digital' },
  closing: { ...LUXURY_BASE.closing, ...SALAM.closing, subheading: 'Atas Kehadiran & Doanya', signature: 'Kami Yang Berbahagia' },
}

const LOVE_STORY: Overrides = { story: { titleTop: 'Our', title: 'Love Story' }, storyEnabled: true }

const TEXT_OVERRIDES: Record<string, Overrides> = {
  'engagement-01': { ...LOVE_STORY },
  'engagement-02': {},
  'engagement-03': { cover: { tagline: 'Join To Celebrate Their Engagement Party' } },
  'engagement-04': { cover: { tagline: 'Join To Celebrate Their Engagement Party' } },
  'anniversary-01': { cover: { label: '7th Anniversary' } },
  'anniversary-02': { ...LOVE_STORY },
}

const SONG = (name: string, v = '1716177324') => `https://res.cloudinary.com/doh2yuweq/video/upload/v${v}/Audio%20Luxee/${name}.mp3`
const MUSIC: Record<string, string> = {
  'engagement-01': SONG('Piano%20Eternal%20Love%20Harmony%205'),
  'engagement-02': SONG('Piano%20Endless%20Romance%202'),
  'engagement-03': SONG('Piano%20Endless%20Romance%201', '1716177325'),
  'engagement-04': SONG('Piano%20Beloved%20Soul%203'),
  'anniversary-01': SONG('Classical%20True%20Love%203'),
  'anniversary-02': SONG('Piano%20Eternal%20Love%20Harmony%205'),
}

const PREVIEW: Record<string, string> = {
  'engagement-01': 'Engagement-01.jpg',
  'engagement-02': 'Engagement-02.jpg',
  'engagement-03': 'Engagement-03.jpg',
  'engagement-04': 'Engagement-04.jpg',
  'anniversary-01': 'aaprintech-anniversary-01-e1759891733986.webp',
  'anniversary-02': 'aaprintech-anniversary-02-e1759891742212.webp',
}

export const isAnniversaryPreset = (id: string) => id.startsWith('anniversary-')

export function buildEngagementSchema(presetId: string) {
  const preset = ENGAGEMENT_PRESETS[presetId] ?? ENGAGEMENT_PRESETS['engagement-01']
  return buildArtSchema({
    preset,
    index: Math.max(0, ENGAGEMENT_PRESET_IDS.indexOf(preset.id)),
    shared: isAnniversaryPreset(preset.id) ? ANNIVERSARY_BASE : ENGAGEMENT_BASE,
    overrides: TEXT_OVERRIDES[preset.id] ?? {},
    musicUrl: MUSIC[preset.id],
    idSuffix: preset.id.replace('engagement-', 'eg').replace('anniversary-', 'an'),
  })
}

/** Nama template grup ini, mis. "Engagement 01" / "Anniversary 01" */
export const isEngagementTemplateName = (name: string) => /^(Engagement|Anniversary) \d{2}$/.test(name)

/** Daftar tema untuk seed: nama, kategori, harga, schema & gambar pratinjau */
export const ENGAGEMENT_TEMPLATES = ENGAGEMENT_PRESET_IDS.map((id, index) => {
  const anniversary = isAnniversaryPreset(id)
  const num = id.split('-')[1]
  return {
    presetId: id,
    index,
    name: `${anniversary ? 'Anniversary' : 'Engagement'} ${num}`,
    category: anniversary ? 'Anniversary' : 'Engagement',
    price: anniversary ? 60000 : 65000,
    schema: buildEngagementSchema(id),
    previewImage: `https://aaprintech.com/wp-content/uploads/2025/10/${PREVIEW[id]}`,
  }
})

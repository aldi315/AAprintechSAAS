/**
 * DEFAULT TEMPLATES — Luxury 01–16 & TOP #1
 *
 * Memakai section `*_premium` yang sama dengan Premium; tampilannya ditentukan
 * preset Luxury (templates/luxury/presets.ts) yang membawa lukisan latar dari
 * aaprintech.com. Teks mengikuti demo Luxury di aaprintech.com.
 * Dipakai oleh prisma/seed.ts.
 */
import type { TemplateSchemaV1, SectionProps } from '@/core/entities/template-schema.entity'
import { LUXURY_PRESETS, LUXURY_PRESET_IDS } from '@/presentation/invitation/templates/luxury/presets'
import type { PremiumPreset } from '@/presentation/invitation/templates/premium/presets'
import { premiumSectionProps } from './premium'

export type SectionKey = keyof ReturnType<typeof premiumSectionProps>
/** Bagian isi yang urutannya bisa diatur per tema */
export type BodyKey = 'couple' | 'story' | 'event' | 'gallery' | 'quote' | 'rsvp' | 'gift'
export type Overrides = Partial<Record<SectionKey, Record<string, unknown>>> & { storyEnabled?: boolean; galleryEnabled?: boolean; giftEnabled?: boolean; order?: BodyKey[] }

/** Teks bersama semua tema Luxury */
export const LUXURY_BASE: Overrides = {
  cover: {
    label: 'The Wedding Of',
    tagline: 'We Invite You To Celebrate Our Wedding',
    greeting: 'Kepada Yth.',
    note: 'You are cordially invited to our wedding.',
    buttonText: 'Buka Undangan',
  },
  couple: {
    salam: '',
    intro: 'Tanpa mengurangi rasa hormat, kami bermaksud mengundang Bapak / Ibu / Saudara/i untuk berhadir pada acara kami.',
    titleTop: '',
    title: 'Kedua Mempelai',
  },
  gallery: { titleTop: '', title: 'Our Moments' },
  quote: { quote: 'A happy marriage is a long conversation which always seems too short.', source: 'Andre Maurois', imageUrl: '' },
  event: { titleTop: '', title: 'Wedding Day', calendarText: 'Add To Calendar' },
  rsvp: { titleTop: '', title: 'Doa & Ucapan', description: 'Doa Restu Anda merupakan karunia yang sangat berarti bagi kami.' },
  gift: {
    titleTop: '',
    title: 'Amplop Digital',
    description: 'Doa Restu Anda merupakan karunia yang sangat berarti bagi kami. Namun jika memberi adalah ungkapan tanda kasih Anda, Anda dapat memberi kado secara cashless.',
    buttonText: 'Kirim Kado Spesial',
  },
  closing: {
    heading: 'Terima Kasih',
    subheading: 'Atas Kehadiran & Doa Restunya',
    message: 'Atas kehadiran dan Doa Restunya kami ucapkan terimakasih.',
    signature: 'Kami Yang Berbahagia, Keluarga Besar Kedua Mempelai',
    imageUrl: '',
    salam: '',
  },
}

const BALI: Overrides = {
  cover: { label: 'Undangan Upacara Manusa Yadnya Pawiwahan' },
  couple: {
    salam: 'Om Swastyastu',
    intro: 'Atas Asung Kertha Wara Nugraha Ida Sang Hyang Widhi Wasa/Tuhan Yang Maha Esa, perkenankan kami mengundang Bapak/Ibu/Saudara/i, pada Resepsi Pawiwahan (Pernikahan) putra-putri kami:',
    title: 'Kedua Mempelai',
  },
  event: { title: 'Save The Date' },
  closing: { salam: 'Om Santih Santih Santih Om' },
}

const BRIDE_GROOM: Overrides = {
  couple: { title: 'Bride & Groom', intro: 'Tanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i, serta kerabat sekalian, untuk menghadiri acara pernikahan kami:' },
  event: { title: 'Wedding Event' },
}

const PASANGAN: Overrides = {
  couple: { title: 'Pasangan Mempelai', intro: 'Kami akan menikah, dan kami ingin Anda menjadi bagian dari hari istimewa kami!' },
  event: { title: 'The Wedding Day' },
}

/** Teks khusus per tema — mengikuti demo masing-masing */
const LUXURY_TEXT_OVERRIDES: Record<string, Overrides> = {
  'luxury-02': { ...BALI, cover: {} },
  'luxury-04': { event: { titleTop: 'Save', title: 'The Date' }, gallery: { title: 'Our Moments' }, rsvp: { title: 'Doa Untuk Pengantin' } },
  'luxury-05': { cover: { label: 'Wedding Invitation' }, event: { titleTop: 'Save', title: 'The Date' }, rsvp: { title: 'Doa Untuk Pengantin' } },
  'luxury-06': BALI,
  'luxury-07': BRIDE_GROOM,
  'luxury-08': PASANGAN,
  'luxury-09': PASANGAN,
  'luxury-10': PASANGAN,
  'luxury-11': PASANGAN,
  'luxury-12': PASANGAN,
  'luxury-13': PASANGAN,
  'luxury-14': PASANGAN,
  'luxury-15': BALI,
  'luxury-16': BRIDE_GROOM,
  'top-01': {
    couple: { titleTop: 'Pasangan', title: 'Mempelai', salam: "Assalamu'alaikum Warahmatullahi Wabarakatuh", intro: 'Tanpa mengurangi rasa hormat, kami bermaksud mengundang Bapak / Ibu / Saudara/i untuk berhadir pada acara pernikahan kami.' },
    quote: {
      quote: 'Dan di antara tanda-tanda kekuasaan-Nya diciptakan-Nya untukmu pasangan hidup dari jenismu sendiri supaya kamu dapat ketenangan hati dan dijadikannya kasih sayang di antara kamu.',
      source: 'Q.S. Ar-Rum: 21',
    },
    event: { titleTop: 'Waktu & Tempat', title: 'Pernikahan' },
    gallery: { titleTop: 'Our Moment', title: 'Wedding Gallery' },
    rsvp: { title: 'RSVP & Doa Ucapan' },
    closing: { message: 'Merupakan suatu kebahagiaan dan kehormatan bagi kami, apabila Bapak/Ibu/Saudara/i, berkenan hadir dan memberikan doa restu kepada kedua mempelai.', salam: "Wassalamu'alaikum Warahmatullahi Wabarakatuh" },
  },
}

/** Lagu latar sesuai demo (Cloudinary milik aaprintech) */
const SONG_ETERNAL_LOVE = 'https://res.cloudinary.com/doh2yuweq/video/upload/v1716177324/Audio%20Luxee/Piano%20Eternal%20Love%20Harmony%205.mp3'
const SONG_BELOVED_SOUL = 'https://res.cloudinary.com/doh2yuweq/video/upload/v1716177324/Audio%20Luxee/Piano%20Beloved%20Soul%203.mp3'
export function luxuryMusicUrl(presetId: string) {
  return presetId === 'top-01' ? SONG_BELOVED_SOUL : SONG_ETERNAL_LOVE
}

/** Gambar pratinjau katalog dari aaprintech.com */
const PREVIEW_FILES: Record<string, string> = {
  'luxury-01': 'Screenshot-2025-10-06-220104.png',
  'luxury-02': 'Screenshot-2025-10-06-220021.png',
  'luxury-03': 'Screenshot-2025-10-06-221407.png',
  'luxury-04': 'Screenshot-2025-10-06-222119.png',
  'luxury-05': 'Screenshot-2025-10-06-222744.png',
  'luxury-06': 'Screenshot-2025-10-06-223757.png',
  'luxury-07': 'Screenshot-2025-10-06-224236.png',
  'luxury-08': 'Screenshot-2025-10-06-224912.png',
  'luxury-09': 'Screenshot-2025-10-06-225633.png',
  'luxury-10': 'Screenshot-2025-10-06-230139.png',
  'luxury-11': 'Screenshot-2025-10-07-110819.png',
  'luxury-12': 'Screenshot-2025-10-07-111803.png',
  'luxury-13': 'Screenshot-2025-10-07-111855.png',
  'luxury-14': 'Screenshot-2025-10-07-112304.png',
  'luxury-15': 'Screenshot-2025-10-07-112415.png',
  'luxury-16': 'Screenshot-2025-10-07-112501.png',
  'top-01': 'Luxee-premium-17.png',
}
export function luxuryPreviewImage(presetId: string) {
  return `https://aaprintech.com/wp-content/uploads/2025/10/${PREVIEW_FILES[presetId]}`
}

const asProps = (props: Record<string, unknown>) => props as SectionProps

const BODY_ORDER: BodyKey[] = ['couple', 'story', 'event', 'gallery', 'quote', 'rsvp', 'gift']

/** Bangun schema lengkap tema berbasis preset art (Luxury, TOP, Adat) */
export function buildArtSchema({ preset, index, shared, overrides, musicUrl, idSuffix }: {
  preset: PremiumPreset
  index: number
  shared: Overrides
  overrides: Overrides
  musicUrl: string
  idSuffix: string
}): TemplateSchemaV1 {
  const base = premiumSectionProps(preset.id, index)
  const p = (k: SectionKey) => asProps({ ...base[k], ...(shared[k] ?? {}), ...(overrides[k] ?? {}) })
  const n = idSuffix

  // Urutan bagian isi; cover selalu pertama, penutup & navigasi selalu terakhir
  const enabled: Partial<Record<SectionKey, boolean>> = {
    story: !!overrides.storyEnabled,
    gallery: overrides.galleryEnabled ?? true,
    gift: overrides.giftEnabled ?? true,
  }
  const order = overrides.order ?? BODY_ORDER
  const body = [...order, ...BODY_ORDER.filter((k) => !order.includes(k))]

  return {
    version: 1,
    theme: {
      primaryColor: preset.colors.primary,
      secondaryColor: preset.colors.dark,
      accentColor: preset.colors.heading,
      backgroundColor: preset.colors.bg,
      textColor: preset.colors.text,
      fontHeading: 'playfair',
      fontScript: 'great-vibes',
      fontBody: 'inter',
    },
    sections: [
      { id: `cover-${n}`, type: 'cover_premium', enabled: true, props: p('cover') },
      ...body.map((k) => ({ id: `${k}-${n}`, type: `${k}_premium` as const, enabled: enabled[k] ?? true, props: p(k) })),
      { id: `closing-${n}`, type: 'closing_premium', enabled: true, props: p('closing') },
      { id: `nav-${n}`, type: 'nav_premium', enabled: true, props: p('nav') },
      { id: `music-${n}`, type: 'music', enabled: true, props: asProps({ themeColor: preset.colors.button ?? preset.colors.primary, musicUrl, bottomOffset: 92 }) },
    ],
  }
}

/** Bangun schema lengkap satu tema Luxury / TOP */
export function buildLuxurySchema(presetId: string): TemplateSchemaV1 {
  const preset = LUXURY_PRESETS[presetId] ?? LUXURY_PRESETS['luxury-01']
  return buildArtSchema({
    preset,
    index: Math.max(0, LUXURY_PRESET_IDS.indexOf(preset.id)),
    shared: LUXURY_BASE,
    overrides: LUXURY_TEXT_OVERRIDES[preset.id] ?? {},
    musicUrl: luxuryMusicUrl(preset.id),
    idSuffix: preset.id.replace('luxury-', 'l').replace('top-', 't'),
  })
}

/** Daftar tema Luxury & TOP untuk seed: nama, harga, schema & gambar pratinjau */
export const LUXURY_TEMPLATES = LUXURY_PRESET_IDS.map((id, index) => ({
  presetId: id,
  index,
  name: id === 'top-01' ? 'TOP #1' : `Luxury ${id.replace('luxury-', '')}`,
  price: id === 'top-01' ? 85000 : 95000,
  schema: buildLuxurySchema(id),
  previewImage: luxuryPreviewImage(id),
}))

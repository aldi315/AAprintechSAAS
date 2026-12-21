/**
 * DEFAULT TEMPLATES — Premium 01–19
 *
 * Semua tema Premium memakai section `*_premium` yang sama; gaya tiap tema
 * ditentukan oleh `props.preset` (lihat templates/premium/presets.ts) dan teks
 * khusus per tema di PREMIUM_TEXT_OVERRIDES.
 * Dipakai oleh prisma/seed.ts dan sebagai default props widget editor.
 */
import type { TemplateSchemaV1, SectionProps } from '@/core/entities/template-schema.entity'
import type { InvitationRenderDTO } from '@/core/entities/invitation-render.entity'
import { PREMIUM_PRESETS, PREMIUM_PRESET_IDS } from '@/presentation/invitation/templates/premium/presets'

const IMG = (id: string, w = 800) => `https://images.unsplash.com/photo-${id}?q=80&w=${w}&auto=format&fit=crop`

const POOL = [
  '1583939003579-730e3918a45a',
  '1519741497674-611481863552',
  '1606800052052-a08af7148866',
  '1529636798458-92182e662485',
  '1511285560929-80b456fea0bc',
  '1537633552985-df8429e8048b',
  '1520854221256-17451cc331bf',
  '1465495976277-4387d4b0b4c6',
  '1515934751635-c81c6bc9a2d8',
]

/** Foto contoh per tema — urutan pool digeser agar tiap tema punya cover berbeda */
export function premiumSampleImages(index: number) {
  const rot = (k: number) => POOL[(index + k) % POOL.length]
  return {
    cover: IMG(rot(0), 900),
    groom: IMG('1507003211169-0a1dd7228f2d', 600),
    bride: IMG('1494790108377-be9c29b29330', 600),
    quote: IMG(rot(8), 1000),
    closing: IMG(rot(4), 1000),
    gallery: [1, 2, 3, 4, 5, 6, 7].map((k) => IMG(rot(k))),
    story: [IMG(rot(2)), IMG(rot(5)), IMG(rot(7))],
  }
}

export const PREMIUM_SAMPLE_IMAGES = premiumSampleImages(0)

/**
 * Data contoh untuk canvas editor & pratinjau. Tanggal tetap (bukan Date.now)
 * agar render server & client identik.
 */
export const PREMIUM_SAMPLE_DATA: InvitationRenderDTO = {
  id: 'preview',
  slug: 'preview',
  brideName: 'Fauziah Ratnasari',
  groomName: 'Andy Hermawan',
  coverImage: PREMIUM_SAMPLE_IMAGES.cover,
  musicUrl: null,
  gallery: PREMIUM_SAMPLE_IMAGES.gallery.map((url) => ({ url })),
  events: [
    { id: 'e1', name: 'Akad Nikah', startTime: '2027-12-10T00:00:00.000Z', endTime: null, location: 'Masjid Raya Sabilal Muhtadin, Jl. Jend. Sudirman No. 1, Banjarmasin', mapsUrl: 'https://maps.google.com/?q=Masjid+Raya+Sabilal+Muhtadin', dresscode: null, note: null },
    { id: 'e2', name: 'Acara Resepsi', startTime: '2027-12-12T02:00:00.000Z', endTime: null, location: 'Gedung Aula Kayuh Baimbai, Jl. Lambung Mangkurat, Banjarmasin', mapsUrl: 'https://maps.google.com/?q=Banjarmasin', dresscode: null, note: null },
  ],
  timezone: 'Asia/Makassar',
  template: { id: 'preview', name: 'Premium', themeConfig: {} },
  seoMeta: { title: null, description: null, ogImage: null },
  reseller: { slug: 'preview', businessName: 'AA Printech' },
}

type SectionKey = 'cover' | 'couple' | 'gallery' | 'quote' | 'event' | 'story' | 'rsvp' | 'gift' | 'closing' | 'nav'

/** Props default (Premium 01) — tiap tema menimpa sebagian lewat PREMIUM_TEXT_OVERRIDES */
export function premiumSectionProps(preset = 'premium-01', index = 0): Record<SectionKey, Record<string, unknown>> {
  const img = premiumSampleImages(index)
  return {
    cover: {
      preset,
      label: 'Wedding Invitation',
      tagline: 'We Invited You To Celebrate Our Wedding',
      greeting: 'Kepada Yth: Bpk/Ibu/Saudara/i',
      note: '*) Mohon maaf apabila ada kesalahan penulisan nama/gelar',
      buttonText: 'Buka Undangan',
      dateText: '',
      imageUrl: img.cover,
      secondImageUrl: img.gallery[0],
    },
    couple: {
      preset,
      salam: "Assalamu'alaikum Warahmatullahi Wabarakatuh",
      intro: 'Tanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i, serta kerabat sekalian, untuk menghadiri acara pernikahan kami:',
      titleTop: '',
      title: '',
      groomFullName: '',
      groomParents: 'Putra Pertama dari Keluarga\nBapak Lorem & Ibu Ipsum',
      groomImage: img.groom,
      groomInstagram: '',
      groomWhatsapp: '',
      brideFullName: '',
      brideParents: 'Putri Keempat dari Keluarga\nBapak Dolor & Ibu Amet',
      brideImage: img.bride,
      brideInstagram: '',
      brideWhatsapp: '',
    },
    gallery: {
      preset,
      titleTop: 'Our Moment',
      title: 'Wedding Gallery',
      maxItems: 9,
      images: [] as string[],
    },
    quote: {
      preset,
      quote: 'Dan di antara tanda-tanda kekuasaan-Nya diciptakan-Nya untukmu pasangan hidup dari jenismu sendiri supaya kamu dapat ketenangan hati dan dijadikannya kasih sayang di antara kamu. Sesungguhnya yang demikian menjadi tanda-tanda kebesaran-Nya bagi orang-orang yang berpikir.',
      source: 'Q.S. Ar-Rum: 21',
      imageUrl: img.quote,
    },
    event: {
      preset,
      titleTop: 'Our Special',
      title: 'Wedding Event',
      intro: '',
      calendarText: 'Simpan ke Kalender',
      showCountdown: true,
      showMap: true,
      showDresscode: true,
    },
    story: {
      preset,
      titleTop: 'Our Love',
      title: 'Wedding Story',
      episodes: [
        { title: 'Awal Bertemu', date: '2019', description: 'Pertemuan sederhana di sebuah acara kampus menjadi awal dari banyak cerita kami.', imageUrl: img.story[0] },
        { title: 'Jalin Komitmen', date: '2022', description: 'Kami memutuskan untuk saling menjaga dan melangkah bersama dengan niat baik.', imageUrl: img.story[1] },
        { title: 'Acara Lamaran', date: '2026', description: 'Kedua keluarga bertemu dan merestui kami untuk melanjutkan ke jenjang pernikahan.', imageUrl: img.story[2] },
      ],
    },
    rsvp: {
      preset,
      titleTop: 'Beri Doa & Ucapan Terbaikmu',
      title: 'Untuk Kedua Mempelai',
      description: 'Tinggalkan kami doa terbaik anda untuk momen bahagia kami',
      footer: 'Hope to see you soon, Stay safe and healthy!',
      showGuestCount: true,
      showMessage: true,
    },
    gift: {
      preset,
      titleTop: 'Hadiah',
      title: 'Pernikahan',
      description: "Kehadiran Anda merupakan sebuah do'a serta rasa syukur bagi kami, namun jika memberi adalah bentuk do'a & cinta kasih bagi Anda, Anda dapat memberi kado secara cashless dan kami akan senang hati menerimanya.",
      buttonText: 'Lihat Rekening',
      accounts: [
        { bankName: 'BCA', accountNumber: '1234567890', accountName: 'Andy Hermawan' },
        { bankName: 'Mandiri', accountNumber: '0987654321', accountName: 'Fauziah Ratnasari' },
      ],
      giftRecipient: 'Fauziah Ratnasari',
      giftAddress: 'Jl. Melati No. 12, Banjarmasin',
    },
    closing: {
      preset,
      heading: 'Terima Kasih',
      subheading: 'Atas Kehadiran & Doa Restunya',
      message: 'Merupakan suatu kehormatan dan kebahagiaan bagi kami sekeluarga apabila Bapak/Ibu/Saudara/i berkenan hadir untuk memberikan doa restu kepada kedua mempelai. Atas kehadiran serta doa restu, kami ucapkan terima kasih.',
      signature: 'Sampai Jumpa di Hari Bahagia Kami,',
      names: '',
      groomFamily: 'Bpk. Lorem Ipsum & Ibu Dolor Sit',
      brideFamily: 'Bpk. Dolor Amet & Ibu Lorem Sit',
      alsoInviting: 'Keluarga Besar Bpk. Putra & Ibu Putri\nKeluarga Besar Bpk. Dewa & Ibu Dewi\nDan seluruh keluarga lainnya.',
      salam: "Wassalamu'alaikum Warahmatullahi Wabarakatuh",
      imageUrl: img.closing,
      footerText: '',
    },
    nav: { preset },
  }
}

type Overrides = Partial<Record<SectionKey, Record<string, unknown>>> & { storyEnabled?: boolean }

const ENGLISH: Overrides = {
  cover: { label: 'The Wedding of', greeting: 'Dear Mr./Mrs./Ms.', buttonText: 'Open Invitation', tagline: 'You are cordially invited to our wedding' },
  couple: { titleTop: 'The Beloved', title: 'Groom & Bride', intro: 'Once in a while, right in the middle of an ordinary life, love gives us a fairy tale.' },
  event: { titleTop: 'Where & When', title: 'Wedding Day', calendarText: 'Save The Date' },
  gallery: { titleTop: 'A Glimpse of', title: 'Our Moments' },
  rsvp: { titleTop: 'Wishes', title: 'To the Bride and Groom' },
  gift: { titleTop: 'Share', title: 'Love' },
  closing: { heading: 'Thank You' },
}

/** Teks khusus per tema — mengikuti nuansa masing-masing demo */
export const PREMIUM_TEXT_OVERRIDES: Record<string, Overrides> = {
  'premium-02': {
    couple: { titleTop: 'Pasangan', title: 'Mempelai', intro: 'Untuk mengikuti Sunnah Rasul-Mu dalam rangka membentuk keluarga yang sakinah, mawaddah, warahmah, maka ijinkanlah kami menikahkannya.' },
    quote: { source: 'Q.S. Ar-Rum: 21' },
    event: { intro: 'Dengan memohon rahmat dan ridho Allah Subhanahu Wa Ta\'ala, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri resepsi pernikahan kami.' },
    gift: { titleTop: 'Hadiah Spesial', title: 'Kado Pernikahan' },
  },
  'premium-03': {
    cover: { label: 'The Wedding of' },
    couple: { title: 'Wedding Couple', intro: 'Atas karunia Tuhan Yang Maha Esa, perkenankanlah kami menyampaikan kabar bahagia kepada Bapak/Ibu/Saudara/i mengenai pernikahan kami.' },
    event: { titleTop: 'Our Special', title: 'Wedding Event' },
    gift: { titleTop: 'Hadiah', title: 'Spesial' },
  },
  'premium-04': ENGLISH,
  'premium-05': {
    cover: { label: 'Undangan Upacara Manusa Yadnya Pawiwahan', buttonText: 'Lihat Undangan' },
    couple: {
      salam: 'Om Swastyastu',
      intro: 'Atas Asung Kertha Wara Nugraha Ida Sang Hyang Widhi Wasa/Tuhan Yang Maha Esa kami bermaksud mengundang Bapak/Ibu/Saudara/i pada Upacara Manusa Yadnya Pawiwahan (Pernikahan) putra dan putri kami.',
      groomFullName: 'I Komang Andy',
      groomParents: 'Putra Pertama dari Keluarga\nBpk. I Wayan Dolor & Ibu Ni Luh Amet',
      brideFullName: 'Ni Wayan Zhea',
      brideParents: 'Putri Keempat dari Keluarga\nBpk. I Nyoman Lorem & Ibu Ni Ketut Ipsum',
    },
    quote: { quote: 'Wahai pasangan suami-istri, semoga kalian tetap bersatu dan tidak pernah terpisahkan. Semoga kalian mencapai hidup penuh kebahagiaan, bermain dengan anak dan cucu, tinggal di rumah yang penuh kegembiraan.', source: 'Rgveda X.85.42' },
    event: { title: 'Wedding Event' },
    gift: { titleTop: 'Wedding Gift', title: 'Amplop Digital' },
    closing: { salam: 'Om Santih Santih Santih Om' },
  },
  'premium-06': {
    cover: { label: 'The Wedding Of', tagline: 'Please be a part of our happiest moment', buttonText: 'Open Invitation' },
    couple: { title: 'Wedding Couple' },
    event: { titleTop: 'Save The Date', title: 'Wedding Day' },
    storyEnabled: true,
  },
  'premium-07': {
    couple: { salam: "Assalamu'alaikum Wr. Wb.", intro: "Maha Suci Allah Subhanahu wa Ta'ala yang telah menciptakan makhluk-Nya berpasang-pasangan. Ya Allah, perkenankanlah dan ridhoilah pernikahan kami.", title: 'Bride & Groom' },
    event: { titleTop: 'Celebrate', title: 'Our Love' },
    story: { titleTop: '', title: 'Our Love Story' },
    gift: { titleTop: '', title: 'Wedding Gift' },
    storyEnabled: true,
  },
  'premium-08': {
    cover: { label: 'The Wedding of' },
    event: { titleTop: '', title: 'Wedding Event' },
    story: { titleTop: '', title: 'Wedding Story' },
    gift: { titleTop: '', title: 'Wedding Gift' },
    storyEnabled: true,
  },
  'premium-09': {
    cover: { label: 'The Wedding Of' },
    couple: { title: 'The Groom & The Bride' },
    event: { titleTop: '', title: 'Join Our Celebration' },
    gift: { titleTop: 'Hadiah', title: 'Spesial' },
  },
  'premium-10': {
    cover: { label: 'Wedding Invitation Of', tagline: 'Kami akan menikah, dan kami ingin Anda menjadi bagian dari hari istimewa kami!' },
    event: { titleTop: 'Wedding Day', title: 'Menuju Hari Istimewa Kami' },
    story: { titleTop: '', title: 'Wedding Story' },
    storyEnabled: true,
  },
  'premium-11': {
    cover: { label: 'The Wedding Of', tagline: 'We invite you to celebrate our wedding.' },
    event: { titleTop: 'Save The Date', title: 'Rangkaian Acara' },
  },
  'premium-12': {
    cover: { tagline: 'We Invite You To Celebrate Our Wedding' },
    event: { titleTop: '', title: 'Wedding Event' },
    gallery: { titleTop: '', title: 'Wedding Gallery' },
  },
  'premium-13': {
    cover: { label: 'Wedding Invitation', buttonText: 'Open Invitation' },
    couple: { salam: 'Assalamualaikum Wr. Wb.', title: 'Pasangan Mempelai' },
    event: { titleTop: '', title: 'Wedding Events' },
  },
  'premium-14': {
    cover: { label: 'The Wedding' },
    couple: { intro: 'Maha Suci Allah SWT yang telah menciptakan makhluk-Nya berpasang-pasangan. Ya Allah, perkenankanlah dan ridhoilah putra-putri kami:', title: 'Pasangan Mempelai' },
    event: { titleTop: '', title: 'The Wedding Event' },
    gallery: { titleTop: '', title: 'Our Love Moments' },
  },
  'premium-15': {
    cover: { label: 'The Wedding' },
    couple: { intro: 'Atas karunia Tuhan Yang Maha Esa, perkenankanlah kami menyampaikan kabar bahagia kepada Bapak/Ibu/Saudara/i mengenai hari pernikahan kami.', title: 'Meet the Happy Couple' },
    event: { titleTop: 'Save The Date', title: 'Hari Pernikahan' },
  },
  'premium-16': {
    cover: { label: 'Wedding Invitation', tagline: "Let's Join Our Wedding Day" },
    couple: { intro: 'Sesungguhnya hati ini telah terhimpun dalam cinta dan bertemu dalam taat kepada-Mu. Eratkanlah ikatannya, kekalkanlah kasih sayangnya, berkahilah jalannya.' },
    rsvp: { titleTop: '', title: 'Untuk Kedua Mempelai' },
  },
  'premium-17': {
    cover: { label: 'The Wedding of', tagline: "You're invited to our wedding ceremony" },
    couple: { title: 'Mempelai', intro: 'When a promise is made, then Allah is the witness between the two promises.' },
    event: { titleTop: '', title: 'Pernikahan' },
    gallery: { titleTop: '', title: 'Gallery' },
    gift: { titleTop: '', title: 'Hadiah Pernikahan' },
  },
  'premium-18': {
    cover: { label: 'Wedding Invitation' },
    gift: { titleTop: '', title: 'Hadiah Pernikahan' },
  },
  'premium-19': {
    cover: { label: 'The Wedding', tagline: 'Appreciate For Your Coming' },
  },
}

/** Lagu latar per tema — sama dengan demo di aaprintech.com (dipakai bila undangan belum memilih lagu sendiri) */
const SONG_BEAUTIFUL_IN_WHITE = 'https://aaprintech.com/wp-content/uploads/2025/02/Video-undangan-digital-song-by-west-life-beautiful-in-white-gr_invitation-Gemilang-Printing-Packaging.mp3'
const SONG_LESUNG_PIPI = 'https://aaprintech.com/wp-content/uploads/2025/05/Raim-Laode-Lesung-Pipi-video-lirik-official-.mp3'
export function premiumMusicUrl(presetId: string) {
  const n = Number(presetId.replace('premium-', ''))
  if (n === 10) return 'https://aaprintech.com/wp-content/uploads/2025/01/AUDIO-UNDANGAN-1.mp3'
  if (n === 11) return 'https://aaprintech.com/wp-content/uploads/2025/05/Tiara-Andini-ft.-Arsy-Widianto-Lagu-Pernikahan-Kita-cover-ver.-saxophone.mp3'
  return n >= 13 ? SONG_LESUNG_PIPI : SONG_BEAUTIFUL_IN_WHITE
}

/** Props widget bersifat bebas (JSON), lebih luas dari union SectionProps bawaan */
const asProps = (props: Record<string, unknown>) => props as SectionProps

/** Bangun schema lengkap satu tema Premium */
export function buildPremiumSchema(presetId: string): TemplateSchemaV1 {
  const index = Math.max(0, PREMIUM_PRESET_IDS.indexOf(presetId))
  const preset = PREMIUM_PRESETS[presetId] ?? PREMIUM_PRESETS['premium-01']
  const base = premiumSectionProps(preset.id, index)
  const o = PREMIUM_TEXT_OVERRIDES[preset.id] ?? {}
  const p = (k: SectionKey) => asProps({ ...base[k], ...(o[k] ?? {}) })
  const n = preset.id.replace('premium-', '')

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
      { id: `cover-p${n}`, type: 'cover_premium', enabled: true, props: p('cover') },
      { id: `couple-p${n}`, type: 'couple_premium', enabled: true, props: p('couple') },
      { id: `story-p${n}`, type: 'story_premium', enabled: !!o.storyEnabled, props: p('story') },
      { id: `gallery-p${n}`, type: 'gallery_premium', enabled: true, props: p('gallery') },
      { id: `quote-p${n}`, type: 'quote_premium', enabled: true, props: p('quote') },
      { id: `event-p${n}`, type: 'event_premium', enabled: true, props: p('event') },
      { id: `rsvp-p${n}`, type: 'rsvp_premium', enabled: true, props: p('rsvp') },
      { id: `gift-p${n}`, type: 'gift_premium', enabled: true, props: p('gift') },
      { id: `closing-p${n}`, type: 'closing_premium', enabled: true, props: p('closing') },
      { id: `nav-p${n}`, type: 'nav_premium', enabled: true, props: p('nav') },
      { id: `music-p${n}`, type: 'music', enabled: true, props: asProps({ themeColor: preset.colors.primary, musicUrl: premiumMusicUrl(preset.id), bottomOffset: 92 }) },
    ],
  }
}

/** Gambar pratinjau katalog (dari situs aaprintech.com): 01–11 di 2025/03, 12–19 di 2025/05 */
export function premiumPreviewImage(presetId: string) {
  const n = presetId.replace('premium-', '')
  const folder = Number(n) <= 11 ? '2025/03' : '2025/05'
  return `https://aaprintech.com/wp-content/uploads/${folder}/premium${n}.jpg`
}

/** Daftar semua tema Premium untuk seed: nama, preset, schema & gambar pratinjau */
export const PREMIUM_TEMPLATES = PREMIUM_PRESET_IDS.map((id, index) => ({
  presetId: id,
  index,
  name: `Premium ${id.replace('premium-', '')}`,
  schema: buildPremiumSchema(id),
  previewImage: premiumPreviewImage(id),
}))

/**
 * DEFAULT TEMPLATE — Kencana Jawi
 *
 * Tema "Jawa modern / dark luxury": latar sogan gelap, aksen emas, ornamen gunungan
 * & motif kawung, foto dalam bingkai gapura lengkung, layar pembuka berupa pintu gebyok.
 * Dipakai oleh prisma/seed.ts dan sebagai default props widget editor.
 */
import type { TemplateSchemaV1, SectionProps } from '@/core/entities/template-schema.entity'
import type { InvitationRenderDTO } from '@/core/entities/invitation-render.entity'

const IMG = (id: string, w = 800) => `https://images.unsplash.com/photo-${id}?q=80&w=${w}&auto=format&fit=crop`

export const KENCANA_JAWI_SAMPLE_IMAGES = {
  hero: IMG('1519741497674-611481863552', 900),
  groom: IMG('1507003211169-0a1dd7228f2d', 600),
  bride: IMG('1494790108377-be9c29b29330', 600),
  story: [
    IMG('1529636798458-92182e662485', 800),
    IMG('1537633552985-df8429e8048b', 800),
    IMG('1606800052052-a08af7148866', 800),
  ],
  closing: IMG('1511285560929-80b456fea0bc', 1200),
}

/**
 * Data contoh untuk canvas editor & pratinjau. Tanggal tetap (bukan Date.now)
 * agar render server & client identik.
 */
export const KENCANA_JAWI_SAMPLE_DATA: InvitationRenderDTO = {
  id: 'preview',
  slug: 'preview',
  brideName: 'Sekar Ayu Larasati',
  groomName: 'Raka Pradipta',
  coverImage: KENCANA_JAWI_SAMPLE_IMAGES.hero,
  musicUrl: null,
  gallery: [
    KENCANA_JAWI_SAMPLE_IMAGES.hero,
    ...KENCANA_JAWI_SAMPLE_IMAGES.story,
    KENCANA_JAWI_SAMPLE_IMAGES.closing,
    IMG('1520854221256-17451cc331bf'),
  ].map((url) => ({ url })),
  events: [
    { id: 'e1', name: 'Akad Nikah', startTime: '2027-06-12T01:00:00.000Z', endTime: '2027-06-12T03:00:00.000Z', location: 'Masjid Gedhe Kauman, Yogyakarta', mapsUrl: 'https://maps.google.com/?q=Masjid+Gedhe+Kauman+Yogyakarta', dresscode: null, note: null },
    { id: 'e2', name: 'Resepsi', startTime: '2027-06-12T04:00:00.000Z', endTime: '2027-06-12T07:00:00.000Z', location: 'Pendopo Agung, Jl. Malioboro, Yogyakarta', mapsUrl: 'https://maps.google.com/?q=Malioboro+Yogyakarta', dresscode: 'Batik / Kebaya', note: null },
  ],
  timezone: 'Asia/Jakarta',
  template: { id: 'preview', name: 'Kencana Jawi', themeConfig: {} },
  seoMeta: { title: null, description: null, ogImage: null },
  reseller: { slug: 'preview', businessName: 'Preview' },
}

const GOLD = '#C9A45C'
const BG = '#1C1714'
const TEXT = '#F2E8D5'
const colors = { themeColor: GOLD, bgColor: BG, textColor: TEXT }

export const kencanaJawiSectionProps = {
  cover: {
    label: 'The Wedding of',
    greeting: 'Kepada Yth. Bapak/Ibu/Saudara/i',
    buttonText: 'Buka Undangan',
    imageUrl: KENCANA_JAWI_SAMPLE_IMAGES.hero,
    ...colors,
  },
  hero: {
    label: 'Pawiwahan',
    subtitle: 'The Wedding of',
    title: '',
    imageUrl: '',
    ...colors,
  },
  quote: {
    quote: 'Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang.',
    source: 'QS. Ar-Rum : 21',
    ...colors,
  },
  couple: {
    title: 'Mempelai',
    salam: "Assalamu'alaikum Warahmatullahi Wabarakatuh",
    intro: 'Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan pernikahan putra-putri kami:',
    groomFullName: '',
    groomParents: 'Putra pertama dari\nBapak Hadi Santoso & Ibu Sri Lestari',
    groomImage: KENCANA_JAWI_SAMPLE_IMAGES.groom,
    groomInstagram: '',
    brideFullName: '',
    brideParents: 'Putri kedua dari\nBapak Bambang Wijaya & Ibu Endang Rahayu',
    brideImage: KENCANA_JAWI_SAMPLE_IMAGES.bride,
    brideInstagram: '',
    ...colors,
  },
  event: {
    title: 'Rangkaian Acara',
    countdownTitle: 'Menuju Hari Bahagia',
    intro: 'Dengan penuh rasa syukur, kami mengharapkan kehadiran Bapak/Ibu/Saudara/i pada:',
    showCountdown: true,
    showMap: true,
    showMapsButton: true,
    showDresscode: true,
    ...colors,
  },
  story: {
    title: 'Kisah Kasih',
    episodes: [
      { title: 'Pertemuan', date: '2019', description: 'Takdir mempertemukan kami di sebuah acara kampus. Sapaan sederhana hari itu menjadi awal dari banyak cerita.', imageUrl: KENCANA_JAWI_SAMPLE_IMAGES.story[0] },
      { title: 'Lamaran', date: '2025', description: 'Dengan niat baik, keluarga kami bertemu dan merestui langkah kami untuk melanjutkan ke jenjang yang lebih serius.', imageUrl: KENCANA_JAWI_SAMPLE_IMAGES.story[1] },
      { title: 'Ijab Kabul', date: '2026', description: 'Insya Allah, kami mengikat janji suci di hadapan Allah SWT, keluarga, dan sahabat tercinta.', imageUrl: KENCANA_JAWI_SAMPLE_IMAGES.story[2] },
    ],
    ...colors,
  },
  gallery: {
    title: 'Galeri Kenangan',
    maxItems: 9,
    images: [] as string[],
    ...colors,
  },
  rsvp: {
    title: 'Doa & Ucapan',
    description: 'Mohon konfirmasi kehadiran Anda serta kirimkan doa restu untuk kedua mempelai.',
    showGuestCount: true,
    showMessage: true,
    ...colors,
  },
  gift: {
    title: 'Amplop Digital',
    description: 'Doa restu Anda merupakan karunia yang sangat berarti bagi kami. Namun jika memberi adalah ungkapan tanda kasih, Anda dapat memberi kado secara cashless.',
    buttonText: 'Kirim Hadiah',
    accounts: [
      { bankName: 'BCA', accountNumber: '1234567890', accountName: 'Nama Mempelai Pria' },
      { bankName: 'Mandiri', accountNumber: '0987654321', accountName: 'Nama Mempelai Wanita' },
    ],
    giftRecipient: '',
    giftAddress: '',
    ...colors,
  },
  closing: {
    heading: 'Matur Nuwun',
    message: 'Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu kepada kedua mempelai.',
    salam: "Wassalamu'alaikum Warahmatullahi Wabarakatuh",
    signature: 'Kami yang berbahagia',
    names: '',
    hashtag: '',
    imageUrl: KENCANA_JAWI_SAMPLE_IMAGES.closing,
    ...colors,
  },
}

/** Props widget bersifat bebas (JSON), lebih luas dari union SectionProps bawaan */
const asProps = (props: Record<string, unknown>) => props as SectionProps

export const kencanaJawiSchema: TemplateSchemaV1 = {
  version: 1,
  theme: {
    primaryColor: GOLD,
    secondaryColor: '#27201B',
    accentColor: '#6E2B26',
    backgroundColor: BG,
    textColor: TEXT,
    fontHeading: 'cormorant',
    fontScript: 'great-vibes',
    fontBody: 'cormorant',
  },
  sections: [
    { id: 'cover-kj', type: 'cover_kencana', enabled: true, props: asProps(kencanaJawiSectionProps.cover) },
    { id: 'hero-kj', type: 'hero_kencana', enabled: true, props: asProps(kencanaJawiSectionProps.hero) },
    { id: 'quote-kj', type: 'quote_kencana', enabled: true, props: asProps(kencanaJawiSectionProps.quote) },
    { id: 'couple-kj', type: 'couple_kencana', enabled: true, props: asProps(kencanaJawiSectionProps.couple) },
    { id: 'event-kj', type: 'event_kencana', enabled: true, props: asProps(kencanaJawiSectionProps.event) },
    { id: 'story-kj', type: 'story_kencana', enabled: true, props: asProps(kencanaJawiSectionProps.story) },
    { id: 'gallery-kj', type: 'gallery_kencana', enabled: true, props: asProps(kencanaJawiSectionProps.gallery) },
    { id: 'rsvp-kj', type: 'rsvp_kencana', enabled: true, props: asProps(kencanaJawiSectionProps.rsvp) },
    { id: 'gift-kj', type: 'gift_kencana', enabled: true, props: asProps(kencanaJawiSectionProps.gift) },
    { id: 'closing-kj', type: 'closing_kencana', enabled: true, props: asProps(kencanaJawiSectionProps.closing) },
    { id: 'music-kj', type: 'music', enabled: true, props: asProps({ themeColor: GOLD }) },
  ],
}

/**
 * DEFAULT TEMPLATE — Spotiviw
 *
 * Tema "aplikasi streaming musik": latar hitam, aksen hijau neon, layar "Now Playing",
 * kartu artis bergradasi, love story sebagai tracklist, mini player + navigasi bawah.
 * Dipakai oleh prisma/seed.ts dan sebagai default props widget editor.
 */
import type { TemplateSchemaV1, SectionProps } from '@/core/entities/template-schema.entity'
import type { InvitationRenderDTO } from '@/core/entities/invitation-render.entity'

const IMG = (id: string, w = 800) => `https://images.unsplash.com/photo-${id}?q=80&w=${w}&auto=format&fit=crop`

export const SPOTIVIW_SAMPLE_IMAGES = {
  cover: IMG('1519741497674-611481863552', 900),
  feature: IMG('1606800052052-a08af7148866', 900),
  groom: IMG('1507003211169-0a1dd7228f2d', 600),
  bride: IMG('1494790108377-be9c29b29330', 600),
  story: [
    IMG('1529636798458-92182e662485', 400),
    IMG('1537633552985-df8429e8048b', 400),
    IMG('1511285560929-80b456fea0bc', 400),
  ],
  gallery: [
    IMG('1519741497674-611481863552'),
    IMG('1529636798458-92182e662485'),
    IMG('1537633552985-df8429e8048b'),
    IMG('1606800052052-a08af7148866'),
    IMG('1511285560929-80b456fea0bc'),
    IMG('1520854221256-17451cc331bf'),
    IMG('1465495976277-4387d4b0b4c6'),
  ],
}

/**
 * Data contoh untuk canvas editor & pratinjau. Tanggal tetap (bukan Date.now)
 * agar render server & client identik.
 */
export const SPOTIVIW_SAMPLE_DATA: InvitationRenderDTO = {
  id: 'preview',
  slug: 'preview',
  brideName: 'Natasya Aulia',
  groomName: 'Aditia Lesmana',
  coverImage: SPOTIVIW_SAMPLE_IMAGES.cover,
  musicUrl: null,
  gallery: SPOTIVIW_SAMPLE_IMAGES.gallery.map((url) => ({ url })),
  events: [
    { id: 'e1', name: 'Akad Nikah', startTime: '2027-04-11T01:00:00.000Z', endTime: '2027-04-11T02:30:00.000Z', location: 'Kediaman Mempelai Wanita\nJl. Melati No. 12, Bogor', mapsUrl: 'https://maps.google.com/?q=Bogor', dresscode: null, note: null },
    { id: 'e2', name: 'Resepsi', startTime: '2027-04-11T03:00:00.000Z', endTime: null, location: 'Kediaman Mempelai Wanita\nJl. Melati No. 12, Bogor', mapsUrl: 'https://maps.google.com/?q=Bogor', dresscode: 'Sage & Cream', note: null },
  ],
  timezone: 'Asia/Jakarta',
  template: { id: 'preview', name: 'Spotiviw', themeConfig: {} },
  seoMeta: { title: null, description: null, ogImage: null },
  reseller: { slug: 'preview', businessName: 'Preview' },
}

const GREEN = '#2BD46B'
const BG = '#0E0E0E'
const TEXT = '#FFFFFF'
const colors = { themeColor: GREEN, bgColor: BG, textColor: TEXT }

export const spotiviwSectionProps = {
  cover: {
    headline: 'Stream our love story.',
    playlistLabel: 'on the special playlist:',
    playlistName: 'Forever Anthem.',
    greeting: 'Dear',
    buttonText: 'Open Invitation',
    imageUrl: '',
    ...colors,
  },
  hero: {
    songTitle: 'Now Playing: Our Wedding Day',
    albumTitle: '',
    duration: '03:24',
    doneText: 'Hari ini acara pernikahannya!',
    imageUrl: '',
    ...colors,
  },
  couple: {
    featureTitle: 'Favorite couple',
    featureImage: SPOTIVIW_SAMPLE_IMAGES.feature,
    salam: '',
    intro: 'Dengan memohon Ridho, Rahmat, dan Berkah Allah SWT, kami bermaksud untuk mengundang Saudara/i dalam acara pernikahan yang kami selenggarakan.',
    brideLabel: 'The Bride',
    brideFullName: '',
    brideParents: 'Putri pertama dari\nBapak Hendra & Ibu Retno',
    brideImage: SPOTIVIW_SAMPLE_IMAGES.bride,
    brideInstagram: '',
    groomLabel: 'The Groom',
    groomFullName: '',
    groomParents: 'Putra kedua dari\nBapak Usup & Ibu Mimi',
    groomImage: SPOTIVIW_SAMPLE_IMAGES.groom,
    groomInstagram: '',
    ...colors,
  },
  event: {
    title: 'Time & Location',
    showMapsButton: true,
    showDresscode: true,
    ...colors,
  },
  story: {
    title: 'Our Love Story',
    episodes: [
      { title: 'Awal Kisah', date: 'November 2024', description: 'Perkenalan singkat lewat seorang teman menjadi awal dari segalanya. Di antara miliaran kemungkinan, semesta mempertemukan kami di waktu yang tidak terduga.', imageUrl: SPOTIVIW_SAMPLE_IMAGES.story[0] },
      { title: 'Lamaran', date: 'Januari 2026', description: 'Hari demi hari kami lalui bersama, belajar memahami dan tumbuh satu sama lain. Hingga di hari yang spesial, kami memutuskan melangkah ke tahap yang lebih serius.', imageUrl: SPOTIVIW_SAMPLE_IMAGES.story[1] },
      { title: 'Menikah', date: 'April 2027', description: 'Kami melangkah ke hari yang selama ini kami panjatkan dalam doa, dengan keyakinan bahwa cinta yang diridhoi Allah pasti menemukan jalannya.', imageUrl: SPOTIVIW_SAMPLE_IMAGES.story[2] },
    ],
    ...colors,
  },
  gallery: {
    title: 'Our Love Mix',
    maxItems: 9,
    images: [] as string[],
    ...colors,
  },
  rsvp: {
    title: 'Beri Doa & Ucapan Terbaikmu',
    description: 'Konfirmasi kehadiranmu dan kirim doa terbaik untuk kami.',
    showGuestCount: true,
    showMessage: true,
    ...colors,
  },
  gift: {
    title: 'Digital Gift',
    description: "Doa restu keluarga, sahabat, serta rekan-rekan semua sudah sangat cukup sebagai hadiah. Namun jika memberi merupakan tanda kasih, kami dengan senang hati menerimanya.",
    accounts: [
      { bankName: 'BCA', accountNumber: '1234567890', accountName: 'Natasya Aulia' },
      { bankName: 'Mandiri', accountNumber: '0987654321', accountName: 'Aditia Lesmana' },
    ],
    giftRecipient: '',
    giftAddress: '',
    whatsappNumber: '',
    ...colors,
  },
  closing: {
    streamingUrl: '',
    streamingTitle: 'Live Streaming',
    message: 'Merupakan suatu kebahagiaan dan kehormatan bagi kami, apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu kepada kami.',
    tagline: 'Hope to see you soon, stay safe and healthy!',
    signature: 'Kami yang berbahagia',
    names: '',
    coInviters: 'Segenap keluarga & sahabat',
    credit: '',
    imageUrl: '',
    ...colors,
  },
  player: {
    title: '',
    artist: '',
    imageUrl: '',
    musicUrl: '',
    ...colors,
  },
}

/** Props widget bersifat bebas (JSON), lebih luas dari union SectionProps bawaan */
const asProps = (props: Record<string, unknown>) => props as SectionProps

export const spotiviwSchema: TemplateSchemaV1 = {
  version: 1,
  theme: {
    primaryColor: GREEN,
    secondaryColor: '#1C1C1C',
    accentColor: '#8C1A6A',
    backgroundColor: BG,
    textColor: TEXT,
    fontHeading: 'inter',
    fontScript: 'inter',
    fontBody: 'inter',
  },
  sections: [
    { id: 'cover-sv', type: 'cover_spotiviw', enabled: true, props: asProps(spotiviwSectionProps.cover) },
    { id: 'hero-sv', type: 'hero_spotiviw', enabled: true, props: asProps(spotiviwSectionProps.hero) },
    { id: 'couple-sv', type: 'couple_spotiviw', enabled: true, props: asProps(spotiviwSectionProps.couple) },
    { id: 'event-sv', type: 'event_spotiviw', enabled: true, props: asProps(spotiviwSectionProps.event) },
    { id: 'story-sv', type: 'story_spotiviw', enabled: true, props: asProps(spotiviwSectionProps.story) },
    { id: 'gallery-sv', type: 'gallery_spotiviw', enabled: true, props: asProps(spotiviwSectionProps.gallery) },
    { id: 'rsvp-sv', type: 'rsvp_spotiviw', enabled: true, props: asProps(spotiviwSectionProps.rsvp) },
    { id: 'gift-sv', type: 'gift_spotiviw', enabled: true, props: asProps(spotiviwSectionProps.gift) },
    { id: 'closing-sv', type: 'closing_spotiviw', enabled: true, props: asProps(spotiviwSectionProps.closing) },
    { id: 'player-sv', type: 'player_spotiviw', enabled: true, props: asProps(spotiviwSectionProps.player) },
  ],
}

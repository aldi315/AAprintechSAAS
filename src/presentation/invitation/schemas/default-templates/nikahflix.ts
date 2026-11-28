/**
 * DEFAULT TEMPLATE — Nikahflix
 *
 * Tema "streaming": latar hitam, aksen merah, hero banner ala halaman judul film,
 * baris poster untuk galeri dan daftar episode untuk kisah cinta.
 * Dipakai oleh prisma/seed.ts dan sebagai default props widget editor.
 */
import type { TemplateSchemaV1, SectionProps } from '@/core/entities/template-schema.entity'

const IMG = (id: string, w = 800) => `https://images.unsplash.com/photo-${id}?q=80&w=${w}&auto=format&fit=crop`

export const NIKAHFLIX_SAMPLE_IMAGES = {
  banner: IMG('1519741497674-611481863552', 1200),
  featured: IMG('1522673607200-164d1b6ce486', 1000),
  groom: IMG('1507003211169-0a1dd7228f2d', 600),
  bride: IMG('1494790108377-be9c29b29330', 600),
  venue: IMG('1465495976277-4387d4b0b4c6', 1000),
  story: [
    IMG('1529636798458-92182e662485', 400),
    IMG('1537633552985-df8429e8048b', 400),
    IMG('1606800052052-a08af7148866', 400),
  ],
  closing: IMG('1511285560929-80b456fea0bc', 1200),
}

export const nikahflixSectionProps = {
  cover: {
    logoText: 'NIKAHFLIX',
    title: 'Siapa yang Menikah?',
    inviteLabel: 'Special invite to :',
    buttonText: 'Buka Undangan',
    themeColor: '#E50914',
    bgColor: '#000000',
    textColor: '#ffffff',
  },
  hero: {
    logoText: 'NIKAHFLIX',
    title: '',
    imageUrl: '',
    badgeText: 'Coming Soon',
    matchText: '100% match',
    ageRating: 'SU',
    duration: '1h 26m',
    showCountdown: true,
    quote: '"Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang." (QS. Ar-Rum: 21)',
    themeColor: '#E50914',
    bgColor: '#000000',
    textColor: '#ffffff',
  },
  couple: {
    rankLabel: '#1',
    featuredTitle: 'Couple Today',
    featuredImage: NIKAHFLIX_SAMPLE_IMAGES.featured,
    intro: 'Segala puji bagi Allah SWT yang telah menjadikan hamba-Nya hidup berpasang-pasangan. Dengan memohon ridho dan rahmat-Nya, kami bermaksud mengundang Bapak/Ibu/Saudara/i dalam acara pernikahan kami.',
    title: 'Bride & Groom',
    groomFullName: '',
    groomParents: 'Putra pertama dari\nBapak & Ibu',
    groomImage: NIKAHFLIX_SAMPLE_IMAGES.groom,
    groomInstagram: '',
    brideFullName: '',
    brideParents: 'Putri kedua dari\nBapak & Ibu',
    brideImage: NIKAHFLIX_SAMPLE_IMAGES.bride,
    brideInstagram: '',
    quote: 'Tersenyumlah saat orang yang kau cintai membuatmu bahagia, dan rindukan mereka saat mereka tidak ada.',
    themeColor: '#E50914',
    bgColor: '#000000',
    textColor: '#ffffff',
  },
  event: {
    title: 'Time & Location',
    imageUrl: NIKAHFLIX_SAMPLE_IMAGES.venue,
    venueNote: '',
    showDresscode: true,
    showMapsButton: true,
    themeColor: '#E50914',
    bgColor: '#000000',
    textColor: '#ffffff',
  },
  story: {
    title: 'Our Love',
    episodes: [
      { title: 'Awal Pertemuan', date: '2019', description: 'Kami pertama kali bertemu di bangku kuliah. Siapa sangka obrolan singkat di perpustakaan menjadi awal dari cerita panjang ini.', imageUrl: NIKAHFLIX_SAMPLE_IMAGES.story[0] },
      { title: 'Melangkah ke Lamaran', date: '2024', description: 'Setelah melewati banyak musim bersama, kami memantapkan hati dan keluarga pun dipertemukan dalam acara lamaran.', imageUrl: NIKAHFLIX_SAMPLE_IMAGES.story[1] },
      { title: 'Janji Sehidup Semati', date: '2026', description: 'Dengan restu keluarga, kami siap memulai babak baru sebagai suami dan istri. Season terbaik baru saja dimulai.', imageUrl: NIKAHFLIX_SAMPLE_IMAGES.story[2] },
    ],
    themeColor: '#E50914',
    bgColor: '#000000',
    textColor: '#ffffff',
  },
  gallery: {
    title: 'Our Moments',
    layout: 'row',
    maxItems: 12,
    images: [] as string[],
    themeColor: '#E50914',
    bgColor: '#000000',
    textColor: '#ffffff',
  },
  rsvp: {
    title: 'Kirim Ucapan & RSVP',
    description: 'Mohon konfirmasi kehadiran Anda serta kirimkan doa & ucapan untuk kedua mempelai.',
    showGuestCount: true,
    showMessage: true,
    themeColor: '#E50914',
    bgColor: '#000000',
    textColor: '#ffffff',
  },
  gift: {
    title: 'Wedding Gift',
    description: 'Doa restu Anda sudah sangat cukup sebagai hadiah. Namun jika memberi merupakan tanda kasih, kami dengan senang hati menerimanya.',
    accounts: [
      { bankName: 'BCA', accountNumber: '1234567890', accountName: 'Nama Mempelai Pria' },
      { bankName: 'Mandiri', accountNumber: '0987654321', accountName: 'Nama Mempelai Wanita' },
    ],
    themeColor: '#E50914',
    bgColor: '#000000',
    textColor: '#ffffff',
  },
  closing: {
    message: 'Merupakan suatu kebahagiaan dan kehormatan bagi kami, apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu kepada kami.',
    signature: 'Kami yang berbahagia',
    names: '',
    hashtag: '',
    imageUrl: NIKAHFLIX_SAMPLE_IMAGES.closing,
    logoText: 'NIKAHFLIX',
    themeColor: '#E50914',
    bgColor: '#000000',
    textColor: '#ffffff',
  },
}

/** Props widget bersifat bebas (JSON), lebih luas dari union SectionProps bawaan */
const asProps = (props: Record<string, unknown>) => props as SectionProps

export const nikahflixSchema: TemplateSchemaV1 = {
  version: 1,
  theme: {
    primaryColor: '#E50914',
    secondaryColor: '#141414',
    accentColor: '#B20710',
    backgroundColor: '#000000',
    textColor: '#FFFFFF',
    fontHeading: 'lato',
    fontScript: 'lato',
    fontBody: 'lato',
  },
  sections: [
    { id: 'cover-nf', type: 'cover_nikahflix', enabled: true, props: asProps(nikahflixSectionProps.cover) },
    { id: 'hero-nf', type: 'hero_nikahflix', enabled: true, props: asProps(nikahflixSectionProps.hero) },
    { id: 'couple-nf', type: 'couple_nikahflix', enabled: true, props: asProps(nikahflixSectionProps.couple) },
    { id: 'event-nf', type: 'event_nikahflix', enabled: true, props: asProps(nikahflixSectionProps.event) },
    { id: 'gallery-nf', type: 'gallery_nikahflix', enabled: true, props: asProps(nikahflixSectionProps.gallery) },
    { id: 'story-nf', type: 'story_nikahflix', enabled: true, props: asProps(nikahflixSectionProps.story) },
    { id: 'rsvp-nf', type: 'rsvp_nikahflix', enabled: true, props: asProps(nikahflixSectionProps.rsvp) },
    { id: 'gift-nf', type: 'gift_nikahflix', enabled: true, props: asProps(nikahflixSectionProps.gift) },
    { id: 'closing-nf', type: 'closing_nikahflix', enabled: true, props: asProps(nikahflixSectionProps.closing) },
    { id: 'music-nf', type: 'music', enabled: true, props: asProps({ themeColor: '#E50914' }) },
  ],
}

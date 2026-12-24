/**
 * Metadata tampilan editor bagian undangan: nama bagian, ikon, label & jenis isian per properti.
 * Properti disimpan apa adanya di customConfig; di sini hanya cara menampilkannya.
 */
import {
  BookHeart,
  CalendarDays,
  Gift,
  Heart,
  Image as ImageIcon,
  LayoutTemplate,
  ListMusic,
  Mail,
  Menu,
  MessageSquareQuote,
  Music,
  Sparkles,
  Timer,
  Users,
  type LucideIcon,
} from 'lucide-react'

export interface SectionMeta {
  label: string
  hint: string
  icon: LucideIcon
}

const SECTION_META: Record<string, SectionMeta> = {
  cover: { label: 'Sampul', hint: 'Halaman pembuka & tombol buka undangan', icon: Mail },
  hero: { label: 'Pembuka', hint: 'Bagian atas setelah undangan dibuka', icon: Sparkles },
  couple: { label: 'Profil', hint: 'Nama, foto, dan orang tua', icon: Users },
  story: { label: 'Cerita', hint: 'Perjalanan & momen penting', icon: BookHeart },
  event: { label: 'Acara', hint: 'Waktu, tempat, peta & hitung mundur', icon: CalendarDays },
  countdown: { label: 'Hitung mundur', hint: 'Waktu menuju acara', icon: Timer },
  gallery: { label: 'Galeri foto', hint: 'Kumpulan foto', icon: ImageIcon },
  quote: { label: 'Kutipan', hint: 'Ayat, doa, atau kata-kata', icon: MessageSquareQuote },
  rsvp: { label: 'RSVP & ucapan', hint: 'Konfirmasi hadir dan doa tamu', icon: Heart },
  gift: { label: 'Amplop digital', hint: 'Rekening & alamat kado', icon: Gift },
  closing: { label: 'Penutup', hint: 'Ucapan terima kasih', icon: Heart },
  nav: { label: 'Menu navigasi', hint: 'Tombol pintas antar bagian', icon: Menu },
  music: { label: 'Musik latar', hint: 'Lagu yang diputar', icon: Music },
  player: { label: 'Pemutar lagu', hint: 'Tampilan pemutar musik', icon: ListMusic },
}

export function sectionMeta(type: string): SectionMeta {
  const base = type.split('_')[0]
  return SECTION_META[base] ?? { label: humanize(base), hint: '', icon: LayoutTemplate }
}

/** Properti teknis yang tidak perlu diubah pelanggan */
const HIDDEN = new Set(['preset', 'id', 'icon', 'layout', 'targetEventIndex', 'bottomOffset'])

const LABELS: Record<string, string> = {
  title: 'Judul',
  titleTop: 'Judul kecil (di atas judul)',
  heading: 'Judul',
  subheading: 'Subjudul',
  subtitle: 'Subjudul',
  headline: 'Judul utama',
  label: 'Label kecil',
  tagline: 'Kalimat pembuka',
  greeting: 'Sapaan tamu',
  buttonText: 'Teks tombol',
  dateText: 'Teks tanggal',
  note: 'Catatan',
  intro: 'Kalimat pengantar',
  salam: 'Salam pembuka',
  description: 'Deskripsi',
  message: 'Pesan',
  quote: 'Kutipan',
  source: 'Sumber kutipan',
  footer: 'Teks bawah',
  footerText: 'Teks bawah',
  footerLabel: 'Label bawah',
  signature: 'Tanda tangan',
  names: 'Nama di penutup',
  hashtag: 'Hashtag',
  imageUrl: 'Foto',
  secondImageUrl: 'Foto kedua',
  featuredImage: 'Foto unggulan',
  featureImage: 'Foto unggulan',
  groomImage: 'Foto pria / tokoh utama',
  brideImage: 'Foto wanita',
  groomFullName: 'Nama lengkap pria / tokoh utama',
  brideFullName: 'Nama lengkap wanita',
  groomParents: 'Orang tua pria / tokoh utama',
  brideParents: 'Orang tua wanita',
  groomInstagram: 'Instagram pria',
  brideInstagram: 'Instagram wanita',
  groomWhatsapp: 'WhatsApp pria',
  brideWhatsapp: 'WhatsApp wanita',
  groomFamily: 'Keluarga pria',
  brideFamily: 'Keluarga wanita',
  groomLabel: 'Label pria',
  brideLabel: 'Label wanita',
  alsoInviting: 'Turut mengundang',
  coInviters: 'Turut mengundang',
  episodes: 'Daftar cerita',
  images: 'Foto galeri',
  maxItems: 'Jumlah foto maksimal',
  columns: 'Jumlah kolom',
  accounts: 'Rekening',
  giftAddress: 'Alamat kirim kado',
  giftRecipient: 'Penerima kado',
  showMap: 'Tampilkan peta',
  showMapsButton: 'Tampilkan tombol peta',
  showCountdown: 'Tampilkan hitung mundur',
  showDresscode: 'Tampilkan dress code',
  showMessage: 'Tamu bisa menulis ucapan',
  showGuestCount: 'Tanyakan jumlah tamu',
  showParents: 'Tampilkan orang tua',
  requireGuestCode: 'Wajib kode tamu',
  calendarText: 'Teks tombol kalender',
  calendarPrefix: 'Awalan judul di kalender',
  countdownTitle: 'Judul hitung mundur',
  venueNote: 'Catatan tempat',
  musicUrl: 'Lagu',
  themeColor: 'Warna aksen',
  bgColor: 'Warna latar',
  textColor: 'Warna teks',
  overlayOpacity: 'Gelap foto latar (0–1)',
  whatsappNumber: 'Nomor WhatsApp',
  logoText: 'Teks logo',
  // sub-isian daftar
  date: 'Tanggal / tahun',
  bankName: 'Bank / e-wallet',
  accountName: 'Atas nama',
  accountNumber: 'Nomor rekening',
}

/** Isian teks panjang (textarea) */
const LONG = new Set([
  'description', 'message', 'intro', 'quote', 'note', 'footer', 'tagline', 'alsoInviting',
  'coInviters', 'giftAddress', 'groomParents', 'brideParents', 'groomFamily', 'brideFamily', 'venueNote',
])

/** Bentuk item daftar yang dikenal — dipakai juga saat daftar masih kosong */
export const LIST_SHAPES: Record<string, string[]> = {
  accounts: ['bankName', 'accountName', 'accountNumber'],
  episodes: ['date', 'title', 'imageUrl', 'description'],
}

export type FieldKind = 'hidden' | 'text' | 'textarea' | 'image' | 'color' | 'boolean' | 'number' | 'url' | 'list' | 'imageList' | 'audio'

export function fieldKind(key: string, value: unknown): FieldKind {
  if (HIDDEN.has(key)) return 'hidden'
  if (key === 'musicUrl') return 'audio'
  if (typeof value === 'boolean') return 'boolean'
  if (typeof value === 'number') return 'number'
  if (Array.isArray(value)) {
    if (key in LIST_SHAPES) return 'list'
    if (value.length && typeof value[0] === 'object') return 'list'
    if (/image|photo|foto/i.test(key)) return 'imageList'
    return value.every((v) => typeof v === 'string') ? 'imageList' : 'hidden'
  }
  if (value !== null && typeof value === 'object') return 'hidden'
  if (/colou?r$/i.test(key)) return 'color'
  if (/image|photo|foto/i.test(key) || /imageurl$/i.test(key)) return 'image'
  if (/url$/i.test(key) || /instagram|whatsapp/i.test(key)) return 'url'
  if (LONG.has(key) || (typeof value === 'string' && value.length > 70)) return 'textarea'
  return 'text'
}

export function fieldLabel(key: string): string {
  return LABELS[key] ?? humanize(key)
}

function humanize(key: string): string {
  const s = key.replace(/_/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase()
  return s.charAt(0).toUpperCase() + s.slice(1)
}

/** Urutan isian teks yang wajar dibaca dari atas ke bawah */
const KEY_ORDER = [
  'label', 'titleTop', 'title', 'heading', 'headline', 'subheading', 'subtitle', 'tagline', 'greeting',
  'salam', 'intro', 'description', 'quote', 'source', 'message',
  'groomFullName', 'groomParents', 'groomFamily', 'groomInstagram', 'groomWhatsapp',
  'brideFullName', 'brideParents', 'brideFamily', 'brideInstagram', 'brideWhatsapp',
  'alsoInviting', 'coInviters', 'names', 'signature',
  'giftRecipient', 'giftAddress', 'buttonText', 'calendarText', 'calendarPrefix',
  'note', 'footer', 'footerText', 'footerLabel', 'hashtag',
  'imageUrl', 'secondImageUrl', 'groomImage', 'brideImage',
]
const rank = (k: string) => {
  const i = KEY_ORDER.indexOf(k)
  return i === -1 ? KEY_ORDER.length : i
}

/** Kelompok tampil: teks dulu, lalu foto, lalu daftar, lalu warna & pengaturan */
const GROUP: Record<FieldKind, number> = {
  text: 0, textarea: 0, url: 0, audio: 0, image: 1, imageList: 2, list: 3, color: 4, number: 5, boolean: 6, hidden: 9,
}
export function sortFields(entries: [string, unknown][]): [string, FieldKind, unknown][] {
  return entries
    .map(([k, v]) => [k, fieldKind(k, v), v] as [string, FieldKind, unknown])
    .filter(([, kind]) => kind !== 'hidden')
    .sort((a, b) => GROUP[a[1]] - GROUP[b[1]] || rank(a[0]) - rank(b[0]))
}

/** Ringkasan satu baris untuk header bagian (mis. judulnya) */
export function sectionSummary(props: Record<string, unknown>): string {
  for (const k of ['title', 'heading', 'headline', 'label', 'quote', 'tagline']) {
    const v = props[k]
    if (typeof v === 'string' && v.trim()) return v.trim()
  }
  return ''
}

/**
 * DEFAULT TEMPLATES — Tema Standar (Standar 01–43 = Demo 01–43 di aaprintech.com)
 *
 * Memakai section `*_premium` dengan preset Standar (templates/standar/presets.ts).
 * Teks mengikuti demo masing-masing. Dipakai oleh prisma/seed.ts.
 */
import { STANDAR_PRESETS, STANDAR_PRESET_IDS } from '@/presentation/invitation/templates/standar/presets'
import { buildArtSchema, LUXURY_BASE, type Overrides } from './luxury'

/** Teks bersama semua tema Standar */
const STANDAR_BASE: Overrides = {
  ...LUXURY_BASE,
  cover: { ...LUXURY_BASE.cover, label: 'The Wedding Of', greeting: 'Kepada Yth. Bpk/Ibu/Saudara/i', tagline: 'We Invite You To Celebrate Our Wedding' },
  couple: {
    ...LUXURY_BASE.couple,
    salam: "Assalamu'alaikum Warahmatullahi Wabarakatuh",
    intro: 'Maha suci Allah yang telah menciptakan makhluk-Nya berpasang-pasangan. Ya Allah, perkenankanlah kami merangkaikan kasih sayang yang Kau ciptakan di antara putra-putri kami:',
    title: 'Pasangan Mempelai',
  },
  quote: {
    quote: 'Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu istri-istri dari jenismu sendiri, supaya kamu cenderung dan merasa tenteram kepadanya, dan dijadikan-Nya di antaramu rasa kasih dan sayang.',
    source: 'Q.S. Ar-Rum: 21',
    imageUrl: '',
  },
  event: { ...LUXURY_BASE.event, title: 'Rangkaian Acara' },
  gallery: { titleTop: 'The Memorable', title: 'Moments' },
  rsvp: { ...LUXURY_BASE.rsvp, title: 'Wishes', description: 'Berikan ucapan terbaik untuk kedua mempelai.' },
  closing: { ...LUXURY_BASE.closing, salam: "Wassalamu'alaikum Warahmatullahi Wabarakatuh" },
}

const LOVE_STORY: Overrides = { story: { titleTop: 'Our', title: 'Love Story' }, storyEnabled: true }

/** Teks khusus per tema — mengikuti demo masing-masing */
const STANDAR_TEXT_OVERRIDES: Record<string, Overrides> = {
  'standar-01': { cover: { label: '' } },
  'standar-02': { cover: { label: 'We Are Getting Married', tagline: '' }, gallery: { titleTop: 'The Memorable', title: 'Wedding Gallery' }, rsvp: { title: 'Wedding Wish' } },
  'standar-03': { cover: { label: 'You Are Invited!', tagline: 'We Are Getting Married' } },
  'standar-04': { cover: { label: 'Undangan Kami', tagline: '' }, event: { title: 'Getting Married' }, rsvp: { title: 'Kirimkan Pesan' } },
  'standar-05': { cover: { label: 'The Wedding Of', tagline: '' }, event: { titleTop: 'With Great Pleasure', title: 'Invite You' } },
  'standar-06': { ...LOVE_STORY, cover: { label: 'The Wedding Of' }, couple: { titleTop: 'Pasangan', title: 'Mempelai' }, event: { titleTop: 'The Wedding', title: 'Events' }, gallery: { titleTop: 'Momen', title: 'Bahagia Kami' } },
  'standar-07': { cover: { label: 'The Wedding of' }, event: { title: 'Rangkaian Acara' } },
  'standar-08': { cover: { label: 'Undangan Pernikahan', tagline: '' } },
  'standar-09': { cover: { label: 'Undangan Pernikahan', tagline: 'Tanpa Mengurangi Rasa Hormat, Kami Mengundang' }, rsvp: { title: 'Buku Tamu' } },
  'standar-10': { cover: { label: 'The Wedding Of', tagline: 'Tanpa mengurangi rasa hormat, kami mengundang' }, rsvp: { title: 'Ucapan & Reservasi' } },
  'standar-11': { cover: { label: 'We Are Getting Married', tagline: 'We Invite You To Celebrate Our Wedding' }, couple: { titleTop: 'The Couple', title: 'Bride & The Groom' }, event: { titleTop: 'Events Schedule', title: 'The Wedding Events' } },
  'standar-12': { cover: { label: 'The Wedding Invitation', tagline: 'Tanpa mengurangi rasa hormat, kami mengundang' }, couple: { salam: 'Bismillaahirrahmaanirrahiim' } },
  'standar-13': { cover: { label: 'The Wedding Of', tagline: '' }, event: { titleTop: 'With Great Pleasure', title: 'Invite You' }, gallery: { titleTop: 'Our Stories', title: 'Wedding Gallery' } },
  'standar-14': { cover: { label: 'The Wedding', tagline: 'We Joyfully Invite You To Celebrate Our Wedding' }, couple: { titleTop: 'Meet The', title: 'Happy Couple' } },
  'standar-15': { cover: { label: 'The Wedding', tagline: '' }, couple: { title: 'Save The Date' }, gallery: { titleTop: "We're Getting Married", title: 'Gallery' } },
  'standar-16': { cover: { label: 'We Invited You', tagline: 'To Celebrate Our Wedding' }, gallery: { titleTop: '', title: 'We Love Each Other' } },
  'standar-17': { cover: { label: 'The Wedding', tagline: '' } },
  'standar-18': { cover: { label: 'The Wedding', tagline: 'We Joyfully Invite You To Celebrate Our Wedding' }, couple: { titleTop: 'Meet The', title: 'Happy Couple' }, event: { title: 'Events & Directions' } },
  'standar-19': { ...LOVE_STORY, cover: { label: "You're Invited", tagline: '' }, closing: { heading: 'Hope To See You There' } },
  'standar-20': { cover: { label: 'Getting Married', tagline: 'We Invited You To Celebrate Our Wedding' }, couple: { title: 'The Beautiful Couple' }, closing: { heading: 'Hope To See You There' } },
  'standar-21': { cover: { label: 'Save The Date', tagline: 'Your Invited' }, couple: { title: 'The Beautiful Couple', intro: 'We joyfully invite you to share in our happiness as we unite in marriage.' }, closing: { heading: 'Hope To See You There' } },
  'standar-22': { cover: { label: 'The Wedding', tagline: 'We Joyfully Invite You To Celebrate Our Wedding' }, couple: { titleTop: 'Meet The', title: 'Happy Couple' } },
  'standar-23': { cover: { label: 'The Wedding', tagline: '' }, gallery: { titleTop: "We're Getting Married", title: 'Gallery' } },
  'standar-24': { cover: { label: 'The Wedding Of', tagline: 'We Invite You To Celebrate Our Wedding' }, event: { titleTop: 'Main Ceremony', title: 'The Wedding Events' } },
  'standar-25': { cover: { label: 'The Wedding', tagline: '' }, couple: { title: 'The Bride & The Groom' } },
  'standar-26': { cover: { label: 'The Wedding', tagline: '' } },
  'standar-27': { cover: { label: 'Walimatul Ursy', tagline: '' } },
  'standar-28': { cover: { label: 'The Wedding Of', tagline: '' }, couple: { intro: 'Kami tengadahkan jemari kepada Allah, memohon ridho-Nya untuk merangkai cinta di antara kami:' } },
  'standar-29': { cover: { label: 'The Wedding', tagline: '' } },
  'standar-30': { cover: { label: 'The Wedding', tagline: '' }, couple: { title: 'Save The Date' } },
  'standar-31': { cover: { label: 'We Invited You', tagline: 'To Celebrate Our Wedding' } },
  'standar-32': { cover: { label: 'With Great Pleasure', tagline: 'Invite You To Celebrate Our Marriage' }, gallery: { titleTop: "We're Getting Married", title: 'Gallery' } },
  'standar-33': { cover: { label: 'The Wedding', tagline: '' }, couple: { titleTop: '', title: 'Mempelai' } },
  'standar-34': { cover: { label: 'The Wedding', tagline: 'Tanpa mengurangi rasa hormat, kami mengundang' } },
  'standar-35': { cover: { label: 'Getting Married', tagline: '' }, rsvp: { title: 'Kirimkan Pesan' } },
  'standar-36': { cover: { label: 'With Great Pleasure', tagline: 'Invite You To Celebrate Our Marriage' }, gallery: { titleTop: "We're Getting Married", title: 'Gallery' } },
  'standar-37': { cover: { label: 'The Wedding', tagline: 'We Invited You To Celebrate Our Wedding' } },
  'standar-38': { cover: { label: 'You Are Cordially Invited', tagline: '' } },
  'standar-39': { cover: { label: 'The Wedding', tagline: '' }, event: { titleTop: 'Our Special', title: 'Wedding Event' } },
  'standar-40': { cover: { label: 'The Wedding', tagline: '' }, gallery: { titleTop: "We're Getting Married", title: 'Gallery' } },
  'standar-41': { cover: { label: 'With Great Pleasure', tagline: 'Invite You To Celebrate Our Marriage' } },
  'standar-42': { cover: { label: 'The Wedding', tagline: 'We Invited You To Celebrate Our Wedding' }, couple: { groomImage: '', brideImage: '' } },
  'standar-43': { cover: { label: 'The Wedding Of', tagline: '' }, couple: { salam: 'Bismillahirrahmanirrohim' } },
}

/** Demo aaprintech memakai lagu berhak cipta; diganti musik piano bebas di Cloudinary aaprintech */
const SONG = (name: string, v = '1716177324') => `https://res.cloudinary.com/doh2yuweq/video/upload/v${v}/Audio%20Luxee/${name}.mp3`
const SONGS = [
  SONG('Piano%20Eternal%20Love%20Harmony%205'),
  SONG('Piano%20Beloved%20Soul%203'),
  SONG('Classical%20True%20Love%203'),
  SONG('Piano%20Endless%20Romance%202'),
  SONG('Jazz%20Symphony%20of%20Love%201'),
  SONG('Piano%20Endless%20Romance%201', '1716177325'),
]

/** Gambar pratinjau katalog Tema Standar (aaprintech.com) */
const STANDAR_PREVIEW: Record<string, string> = {
  'standar-01': '2024/12/Demo-WDP-58-1.jpg',
  'standar-02': '2025/01/1080.png',
  'standar-03': '2024/12/WDP-60.jpg',
  'standar-04': '2024/12/PRIVIEW_WEDTS_03-1.png',
  'standar-05': '2024/12/PRIVIEW-MOCKUP-9-1.png',
  'standar-06': '2025/01/Screenshot-1-e1742899097977.png',
  'standar-07': '2024/12/1079.png',
  'standar-08': '2025/01/1055.png',
  'standar-09': '2024/12/1054.png',
  'standar-10': '2024/12/1053.png',
  'standar-11': '2024/12/1052.png',
  'standar-12': '2024/12/1051-2.png',
  'standar-13': '2024/12/PRIVIEW-MOCKUP-8-1.png',
  'standar-14': '2024/12/PRIVIEW-MOCKUP-31-2.png',
  'standar-15': '2024/12/PRIVIEW-MOCKUP-10-1.png',
  'standar-16': '2024/12/PRIVIEW-MOCKUP-11-1.png',
  'standar-17': '2024/12/PRIVIEW-MOCKUP-12-1.png',
  'standar-18': '2024/12/PRIVIEW-MOCKUP-13-1.png',
  'standar-19': '2024/12/PRIVIEW-MOCKUP-30-2.png',
  'standar-20': '2024/12/PRIVIEW-MOCKUP-15-1.png',
  'standar-21': '2024/12/PRIVIEW-MOCKUP-16-1.png',
  'standar-22': '2024/12/PRIVIEW-MOCKUP-18-1.png',
  'standar-23': '2024/12/PRIVIEW-MOCKUP-17-1.png',
  'standar-24': '2024/12/PRIVIEW-MOCKUP-19-1.png',
  'standar-25': '2024/12/PRIVIEW-MOCKUP-20-1.png',
  'standar-26': '2024/12/PRIVIEW-MOCKUP-21-1.png',
  'standar-27': '2024/12/PRIVIEW-MOCKUP-22-2.png',
  'standar-28': '2024/12/PRIVIEW-MOCKUP-23-2.png',
  'standar-29': '2024/12/PRIVIEW-MOCKUP-24-2.png',
  'standar-30': '2024/12/PRIVIEW-MOCKUP-25-2.png',
  'standar-31': '2024/12/PRIVIEW-MOCKUP-26-2.png',
  'standar-32': '2024/12/PRIVIEW-MOCKUP-27-2.png',
  'standar-33': '2024/12/PRIVIEW-MOCKUP-28-2.png',
  'standar-34': '2024/12/PRIVIEW-MOCKUP-29-2.png',
  'standar-35': '2024/12/PRIVIEW-MOCKUP-45-2.png',
  'standar-36': '2024/12/PRIVIEW-MOCKUP-44-2.png',
  'standar-37': '2024/12/PRIVIEW-MOCKUP-43-2.png',
  'standar-38': '2024/12/PRIVIEW-MOCKUP-42-2.png',
  'standar-39': '2024/12/PRIVIEW-MOCKUP-41-2.png',
  'standar-40': '2024/12/PRIVIEW-MOCKUP-40-2.png',
  'standar-41': '2024/12/PRIVIEW-MOCKUP-39-2.png',
  'standar-42': '2024/12/PRIVIEW-MOCKUP-38-2.png',
  'standar-43': '2024/12/PRIVIEW-MOCKUP-37-2.png',
}

export function buildStandarSchema(presetId: string) {
  const preset = STANDAR_PRESETS[presetId] ?? STANDAR_PRESETS['standar-01']
  const index = Math.max(0, STANDAR_PRESET_IDS.indexOf(preset.id))
  return buildArtSchema({
    preset,
    index,
    shared: STANDAR_BASE,
    overrides: STANDAR_TEXT_OVERRIDES[preset.id] ?? {},
    musicUrl: SONGS[index % SONGS.length],
    idSuffix: preset.id.replace('standar-', 'sd'),
  })
}

/** Nama template Standar bernomor, mis. "Standar 01" */
export const isStandarTemplateName = (name: string) => /^Standar \d{2}$/.test(name)

/** Daftar Tema Standar untuk seed: nama, harga, schema & gambar pratinjau */
export const STANDAR_TEMPLATES = STANDAR_PRESET_IDS.map((id, index) => ({
  presetId: id,
  index,
  name: `Standar ${id.replace('standar-', '')}`,
  price: 50000,
  schema: buildStandarSchema(id),
  previewImage: `https://aaprintech.com/wp-content/uploads/${STANDAR_PREVIEW[id]}`,
}))

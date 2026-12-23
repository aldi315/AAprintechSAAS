/**
 * DEFAULT TEMPLATES — Birthday 01–04, Khitanan 01–06, Aqiqah 01–02 & Bridal Shower
 *
 * Acara satu orang: data undangan memakai groomName sebagai nama utama dan
 * brideName kosong (lihat src/lib/event-kinds.ts). Memakai section `*_premium`
 * dengan preset di templates/event/presets.ts; teks mengikuti demo aaprintech.com.
 * Dipakai oleh prisma/seed.ts.
 */
import { EVENT_PRESETS, EVENT_PRESET_IDS } from '@/presentation/invitation/templates/event/presets'
import { buildArtSchema, LUXURY_BASE, type Overrides } from './luxury'

const U10 = (file: string) => `https://aaprintech.com/wp-content/uploads/2025/10/${file}`
const SONG = (name: string, v = '1716177324') => `https://res.cloudinary.com/doh2yuweq/video/upload/v${v}/Audio%20Luxee/${name}.mp3`

/** Kosongkan bagian khas pasangan (keluarga mempelai, rekening kedua) */
const SINGLE: Overrides = {
  couple: { brideFullName: '', brideParents: '', brideImage: '', brideInstagram: '', brideWhatsapp: '' },
  closing: { names: '', groomFamily: '', brideFamily: '', alsoInviting: '' },
  nav: { coupleLabel: 'Profil' },
}

const ISLAMIC_SALAM = {
  couple: { salam: "Assalamu'alaikum Warahmatullahi Wabarakatuh" },
  closing: { salam: "Wassalamu'alaikum Warahmatullahi Wabarakatuh" },
}

const gift = (owner: string, title = 'Amplop Digital', description = 'Doa Anda merupakan karunia yang sangat berarti bagi kami. Namun jika memberi adalah ungkapan tanda kasih Anda, Anda dapat memberi kado secara cashless.') => ({
  ...LUXURY_BASE.gift,
  title,
  description,
  accounts: [{ bankName: 'BCA', accountNumber: '1234567890', accountName: owner }],
  giftRecipient: owner,
})

const merge = (...list: Overrides[]): Overrides => {
  const out: Overrides = {}
  for (const o of list) {
    for (const [k, v] of Object.entries(o)) {
      const key = k as keyof Overrides
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        (out as Record<string, unknown>)[key] = { ...((out as Record<string, unknown>)[key] as object ?? {}), ...v }
      } else {
        (out as Record<string, unknown>)[key] = v
      }
    }
  }
  return out
}

const BIRTHDAY_BASE = merge(LUXURY_BASE, SINGLE, {
  cover: { label: 'Happy Birthday', tagline: 'You Are Invited To My Birthday Party', greeting: 'Kepada :', note: '', buttonText: 'Buka Undangan' },
  couple: { salam: '', intro: 'Hello teman-teman, datang ke pesta ulang tahunku ya!', titleTop: '', title: 'The Birthday Star', groomParents: 'Putri dari Bpk. Dio & Ibu Levi' },
  quote: { quote: '17 years of laughter, love, and happiness.', source: '' },
  event: { titleTop: '', title: 'Party Event', calendarText: 'Simpan ke Kalender', calendarPrefix: 'Ulang Tahun', icon: 'calendar' },
  gallery: { titleTop: '', title: 'Galeri Fotoku' },
  rsvp: { titleTop: 'Kirim Ucapan', title: '& Konfirmasi Kehadiran', description: 'Kirimkan ucapan & doa terbaikmu, dan beri tahu kami apakah kamu bisa datang.' },
  gift: gift('Bpk. Dio', 'Kirim Hadiah Spesial', 'Terima kasih telah menambahkan semangat kegembiraan pada ulang tahun ini dengan pemberian hadiah terbaik Anda.'),
  closing: { heading: 'Terima Kasih', subheading: 'Atas Kehadiran & Doanya', message: 'Merupakan suatu kebahagiaan dan kehormatan, apabila teman-teman berkenan hadir dan memberikan doa terbaiknya.', signature: 'Best Regards,', salam: '', footerLabel: 'Undangan Ulang Tahun Digital' },
})

const KHITAN_BASE = merge(LUXURY_BASE, SINGLE, ISLAMIC_SALAM, {
  cover: { label: 'Walimatul Khitan', tagline: 'Undangan Syukuran Khitan', greeting: 'Kepada Yth. Bapak / Ibu / Saudara/i', note: '*) Mohon maaf apabila ada kesalahan penulisan nama/gelar' },
  couple: { intro: 'Dengan memohon rahmat & ridha Allah SWT, kami bermaksud menyelenggarakan acara Khitan putra kami. Kami mengundang Bapak/Ibu/Saudara/i untuk berhadir pada acara Tasyakuran Khitan ini.', titleTop: '', title: 'Putra Kami', groomParents: 'Putra Pertama\nBapak Ahmad & Ibu Dio' },
  quote: { quote: 'Berkhitanlah, sesungguhnya khitan itu dapat menjadikan wajah lebih cerah dan menambah kebahagiaan dalam keluarga.', source: 'HR. Ummu Athiyah' },
  event: { titleTop: 'Yang InsyaAllah Akan Dilaksanakan', title: 'Acara Khitanan', calendarPrefix: 'Walimatul Khitan', icon: 'calendar' },
  gallery: { titleTop: '', title: 'Galeri Foto' },
  rsvp: { titleTop: 'Doa & Ucapan', title: 'Untuk Anak Kami', description: 'Semoga ananda menjadi anak yang sholeh dan senantiasa dalam lindungan Allah SWT.' },
  gift: gift('Bpk. Ahmad Dio'),
  closing: { heading: 'Terima Kasih', subheading: "Atas Kehadiran & Do'a Restunya", message: 'Merupakan suatu kebahagiaan dan kehormatan bagi kami, apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu kepada putra kami.', signature: 'Kami Yang Berbahagia,\nKel. Bapak Ahmad & Ibu Dio', footerLabel: 'Undangan Khitanan Digital' },
})

const AQIQAH_BASE = merge(LUXURY_BASE, SINGLE, ISLAMIC_SALAM, {
  cover: { label: 'Tasmiyah & Aqiqah', tagline: 'Undangan Tasyakuran', greeting: 'Kepada Yth. Bapak / Ibu / Saudara/i', note: '' },
  couple: { intro: 'Tanpa mengurangi rasa hormat, kami bermaksud mengundang Bapak/Ibu/Saudara/i pada acara Tasyakuran Aqiqah anak kami:', titleTop: '', title: 'Buah Hati Kami', groomParents: 'Putra Pertama\nBapak Ahmad & Ibu Dio\nLahir: 12 Desember 2026' },
  quote: { quote: 'Setiap anak tergadai dengan aqiqahnya, disembelihkan untuknya pada hari ketujuh, dicukur rambutnya, dan diberi nama.', source: 'HR. Abu Dawud' },
  event: { titleTop: 'Yang InsyaAllah Akan Dilaksanakan', title: 'Acara Tasmiyah & Aqiqah', calendarPrefix: 'Aqiqah', icon: 'calendar' },
  gallery: { titleTop: '', title: 'Galeri Foto' },
  rsvp: { titleTop: 'Ucapan & Doa', title: 'Terbaik Anda', description: 'Semoga ananda tumbuh menjadi anak yang sholeh, sehat, dan berbakti kepada orang tua.' },
  gift: gift('Bpk. Ahmad Dio'),
  closing: { heading: 'Terima Kasih', subheading: "Atas Kehadiran & Do'a Restunya", message: 'Menjadi sebuah kesan yang mendalam bagi kami, apabila Bapak/Ibu/Saudara/i berkenan hadir untuk memberikan doa restu kepada putra kami.', signature: 'Kami Yang Berbahagia,\nKel. Bapak Ahmad & Ibu Dio', footerLabel: 'Undangan Aqiqah Digital' },
})

const BRIDAL_BASE = merge(LUXURY_BASE, SINGLE, {
  cover: { label: "You're Invited To A", tagline: 'Bridal Shower Party', greeting: 'Welcome To..', note: '' },
  couple: { salam: '', intro: 'Tanpa mengurangi rasa hormat, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara bridal shower kami.', titleTop: '', title: 'The Bride To Be', groomParents: 'Putri Ketiga\nBapak Levi & Ibu Anna' },
  quote: { quote: 'A happy marriage is a long conversation which always seems too short.', source: 'Andre Maurois' },
  event: { titleTop: 'Save The Date', title: 'Acara Bridal Shower', calendarPrefix: 'Bridal Shower', icon: 'calendar' },
  gallery: { titleTop: 'Momen Indah Kita', title: 'Bridal Gallery' },
  rsvp: { titleTop: 'Reservation', title: 'RSVP & Wishes', description: 'Mohon bantu kami mempersiapkan acara dengan mengonfirmasi kehadiran Anda.' },
  gift: gift('Levi Ana', 'Kado Digital'),
  closing: { heading: 'Terima Kasih', subheading: 'Atas Kehadiran & Doanya', message: 'Merupakan suatu kebahagiaan bagi kami apabila Anda berkenan hadir dan merayakan momen istimewa ini bersama kami.', signature: 'With Love,', salam: '', footerLabel: 'Undangan Bridal Shower Digital' },
})

/** Foto profil contoh (stok aaprintech.com), bisa diganti pengguna di editor */
const PHOTO: Record<string, string> = {
  'birthday-01': U10('pexels-karolina-grabowska-6256249.jpg'),
  'birthday-02': U10('pexels-karolina-grabowska-6256332.jpg'),
  'birthday-03': U10('pexels-ivan-samkov-9627784.jpg'),
  'birthday-04': U10('pexels-mohd-arif-14408933-scaled-1.jpg'),
  'khitanan-02': U10('01-6.webp'),
  'khitanan-03': U10('02-1.webp'),
  'aqiqah-01': U10('03-1.webp'),
  'aqiqah-02': U10('01-6.webp'),
  'bridal-shower': U10('pexels-fadhil-wy-7476709-1.jpg'),
}

const TEXT_OVERRIDES: Record<string, Overrides> = {
  'birthday-01': { cover: { label: '17th Birthday' } },
  'birthday-02': { cover: { label: 'Birthday Party' }, couple: { titleTop: 'Honoring', title: 'Birthday Boy', groomParents: 'As He Turns Seventeen!' } },
  'birthday-03': { couple: { intro: 'Hello teman-teman, datang ke ulang tahunku yang ke-7 ya!', groomParents: 'Putri dari Bpk. Dio & Ibu Levi' }, closing: { signature: 'Hormat Kami Yang Mengundang,\nBpk. Dio & Ibu Levi' } },
  'birthday-04': { couple: { intro: 'Hello teman-teman, datang ke ulang tahunku yang ke-7 ya!', title: 'Birthday Boy', groomParents: 'Putra dari Bpk. Dio & Ibu Levi' }, closing: { signature: 'Hormat Kami Yang Mengundang,\nBpk. Dio & Ibu Levi' } },
  'khitanan-03': { cover: { tagline: 'Tasyakuran Khitan Putra Kami' } },
  'khitanan-04': { cover: { label: 'Syukuran Khitan' } },
  'khitanan-05': { cover: { label: 'Syukuran Khitan' } },
  'khitanan-06': { cover: { label: 'Syukuran Khitan', tagline: 'Kami mengundang Anda di acara tasyakuran khitan anak kami' } },
  'aqiqah-02': { cover: { label: 'Undangan Syukuran' } },
}

/** Lagu latar (Cloudinary milik aaprintech; lagu komersial di demo diganti piano) */
const MUSIC: Record<string, string> = {
  'birthday-01': SONG('Classical%20True%20Love%203'),
  'birthday-02': SONG('Jazz%20Symphony%20of%20Love%201'),
  'birthday-03': SONG('Piano%20Eternal%20Love%20Harmony%205'),
  'birthday-04': SONG('Piano%20Endless%20Romance%202'),
  'khitanan-01': SONG('Piano%20Beloved%20Soul%203'),
  'khitanan-02': SONG('Piano%20Beloved%20Soul%203'),
  'khitanan-03': SONG('Piano%20Endless%20Romance%201', '1716177325'),
  'khitanan-04': SONG('Piano%20Endless%20Romance%202'),
  'khitanan-05': SONG('Piano%20Eternal%20Love%20Harmony%205'),
  'khitanan-06': SONG('Piano%20Eternal%20Love%20Harmony%205'),
  'aqiqah-01': SONG('Piano%20Eternal%20Love%20Harmony%205'),
  'aqiqah-02': SONG('Piano%20Eternal%20Love%20Harmony%205'),
  'bridal-shower': SONG('Piano%20Endless%20Romance%202'),
}

const PREVIEW: Record<string, string> = {
  'birthday-01': '2025/10/aaprintech-birthday-01-e1759891720969.webp',
  'birthday-02': '2025/10/aaprintech-birthday-02-e1759891712563.webp',
  'birthday-03': '2025/10/aaprintech-birthday-03-e1759891694259.webp',
  'birthday-04': '2025/10/aaprintech-birthday-04-e1759891701675.webp',
  'khitanan-01': '2025/09/khitanan-01.jpg',
  'khitanan-02': '2025/09/khitanan-02.jpg',
  'khitanan-03': '2025/09/khitanan-03.jpg',
  'khitanan-04': '2025/10/Screenshot-2025-10-07-143835.png',
  'khitanan-05': '2025/10/Screenshot-2025-10-07-143853.png',
  'khitanan-06': '2025/10/Screenshot-2025-10-07-144139.png',
  'aqiqah-01': '2025/10/Screenshot-2025-10-07-162827.png',
  'aqiqah-02': '2025/10/Screenshot-2025-10-07-163147.png',
  'bridal-shower': '2025/10/bridal-shower-e1759891560980.png',
}

type Family = 'birthday' | 'khitanan' | 'aqiqah' | 'bridal-shower'
export const eventFamilyOf = (presetId: string): Family =>
  presetId.startsWith('birthday-') ? 'birthday' : presetId.startsWith('khitanan-') ? 'khitanan' : presetId.startsWith('aqiqah-') ? 'aqiqah' : 'bridal-shower'

const FAMILY: Record<Family, { base: Overrides; category: string; price: number; title: (num: string) => string }> = {
  birthday: { base: BIRTHDAY_BASE, category: 'Birthday', price: 50000, title: (n) => `Birthday ${n}` },
  khitanan: { base: KHITAN_BASE, category: 'Khitanan', price: 60000, title: (n) => `Khitanan ${n}` },
  aqiqah: { base: AQIQAH_BASE, category: 'Aqiqah', price: 60000, title: (n) => `Aqiqah ${n}` },
  'bridal-shower': { base: BRIDAL_BASE, category: 'Bridal Shower', price: 65000, title: () => 'Bridal Shower' },
}

export function buildEventSchema(presetId: string) {
  const preset = EVENT_PRESETS[presetId] ?? EVENT_PRESETS['birthday-01']
  const family = FAMILY[eventFamilyOf(preset.id)]
  const photo = PHOTO[preset.id]
  return buildArtSchema({
    preset,
    index: Math.max(0, EVENT_PRESET_IDS.indexOf(preset.id)),
    shared: family.base,
    overrides: merge(TEXT_OVERRIDES[preset.id] ?? {}, { couple: { groomImage: photo ?? '' } }),
    musicUrl: MUSIC[preset.id],
    idSuffix: preset.id.replace('birthday-', 'bd').replace('khitanan-', 'kh').replace('aqiqah-', 'aq').replace('bridal-shower', 'bs'),
  })
}

/** Nama template grup ini, mis. "Birthday 01", "Khitanan 03", "Bridal Shower" */
export const isEventTemplateName = (name: string) => /^(Birthday|Khitanan|Aqiqah) \d{2}$/.test(name) || name === 'Bridal Shower'

/** Contoh data demo (nama, acara & foto galeri) per tema untuk seed */
export const EVENT_DEMO: Record<Family, { name: string; event: string; at: string; gallery: string[] }> = {
  birthday: {
    name: 'Levi Ana', event: 'Birthday Party', at: '2027-12-26T18:30:00+08:00',
    gallery: ['pexels-karolina-grabowska-6256251.jpg', 'pexels-karolina-grabowska-6256367.jpg', 'pexels-karolina-grabowska-6256320.jpg', 'pexels-karolina-grabowska-6256395.jpg', 'pexels-emma-bauso-2253831.jpg', 'pexels-fu-zhichao-587741.jpg'].map(U10),
  },
  khitanan: {
    name: 'Dio Achmad', event: 'Acara Khitanan', at: '2027-12-12T08:00:00+08:00',
    gallery: ['01-6.webp', '02-1.webp', '03-1.webp', '04.webp'].map(U10),
  },
  aqiqah: {
    name: 'Dio Achmad', event: 'Acara Tasmiyah & Aqiqah', at: '2027-12-12T09:00:00+08:00',
    gallery: ['01-6.webp', '02-1.webp', '03-1.webp', '04.webp'].map(U10),
  },
  'bridal-shower': {
    name: 'Levi Ana', event: 'Bridal Shower', at: '2027-12-12T08:00:00+08:00',
    gallery: ['pexels-fadhil-wy-7476709-1.jpg', 'women-making-preparations-wedding.jpg', 'medium-shot-smiley-women-celebrating-engagement.jpg', 'close-up-beautiful-girls-white-bathrobes-with-towels-head-sunglasses-drinking-coffee-bed-hotel-room.jpg'].map(U10),
  },
}

/** Nama demo khusus per tema (mengikuti foto contoh) */
export const EVENT_DEMO_NAME: Record<string, string> = {
  'birthday-02': 'Levi Dio',
  'birthday-04': 'Mohammed Levi Dio',
}

/** Daftar tema untuk seed: nama, kategori, harga, schema & gambar pratinjau */
export const EVENT_TEMPLATES = EVENT_PRESET_IDS.map((id, index) => {
  const family = eventFamilyOf(id)
  const f = FAMILY[family]
  return {
    presetId: id,
    index,
    family,
    name: f.title(id.split('-').pop() ?? ''),
    category: f.category,
    price: f.price,
    schema: buildEventSchema(id),
    previewImage: `https://aaprintech.com/wp-content/uploads/${PREVIEW[id]}`,
  }
})

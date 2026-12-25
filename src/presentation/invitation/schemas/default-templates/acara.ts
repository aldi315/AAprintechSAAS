/**
 * DEFAULT TEMPLATES — Tema acara umum (seminar, rapat, kajian, kelulusan, reuni, wisuda, umroh)
 *
 * Seperti Birthday/Khitanan, acara memakai satu nama: groomName berisi nama acara
 * (atau nama wisudawan/jamaah) dan brideName kosong. Section "story" dipakai untuk
 * susunan acara atau daftar pembicara. Dipakai oleh prisma/seed.ts.
 */
import { ACARA_PRESETS, ACARA_PRESET_IDS } from '@/presentation/invitation/templates/acara/presets'
import { buildArtSchema, LUXURY_BASE, type Overrides } from './luxury'

const U10 = (file: string) => `https://aaprintech.com/wp-content/uploads/2025/10/${file}`
const SONG = (name: string, v = '1716177324') => `https://res.cloudinary.com/doh2yuweq/video/upload/v${v}/Audio%20Luxee/${name}.mp3`

/** Teks bersama: tanpa istilah mempelai, tanpa amplop digital */
const ACARA_BASE: Overrides = {
  cover: { ...LUXURY_BASE.cover, label: 'Undangan', tagline: '', greeting: 'Kepada Yth. Bapak / Ibu / Saudara/i', note: '', buttonText: 'Buka Undangan' },
  couple: { salam: '', intro: '', titleTop: '', title: 'Tentang Acara', groomParents: '', groomImage: '', brideFullName: '', brideParents: '', brideImage: '', brideInstagram: '', brideWhatsapp: '' },
  quote: { quote: '', source: '', imageUrl: '' },
  story: { titleTop: '', title: 'Susunan Acara', episodes: [] },
  event: { ...LUXURY_BASE.event, titleTop: '', title: 'Waktu & Tempat', calendarText: 'Simpan ke Kalender', calendarPrefix: 'Acara', icon: 'calendar' },
  gallery: { titleTop: '', title: 'Galeri' },
  rsvp: { titleTop: '', title: 'Konfirmasi Kehadiran', description: 'Mohon konfirmasi kehadiran Anda paling lambat H-7 sebelum acara.', footer: '' },
  closing: { heading: 'Terima Kasih', subheading: 'Atas Perhatian & Kehadirannya', message: 'Merupakan suatu kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir.', signature: 'Hormat Kami,', names: '', groomFamily: '', brideFamily: '', alsoInviting: '', imageUrl: '', salam: '', footerLabel: 'Undangan Digital' },
  nav: { coupleLabel: 'Tentang' },
  storyEnabled: true,
  giftEnabled: false,
}

interface Episode { title: string; date: string; description: string; imageUrl?: string }
const item = (date: string, title: string, description = '', imageUrl = ''): Episode => ({ date, title, description, imageUrl })

const FACES = ['img_0002_03-1.jpg', 'img_0000_01-1.jpg', 'img_0001_02-1.jpg', 'img_0003_04-1.jpg'].map(U10)
const SPEAKERS = { titleTop: "Who's Speaking?", title: 'Pembicara', episodes: FACES.map((url, i) => item('Jabatan Pembicara', `Nama Pembicara ${i + 1}`, 'Topik yang dibawakan pembicara pada acara ini.', url)) }

interface Demo { name: string; events: { name: string; at: string; location: string }[]; gallery: string[] }
interface Def { title: string; category: string; text: Overrides; music: string; preview: string; demo: Demo }

const HALL = 'Gedung Aula Kayuh Baimbai, Jl. Lambung Mangkurat, Banjarmasin'
const WORK = ['pexels-fauxels-3182834.jpg', 'pexels-canva-studio-3277808.jpg', 'pexels-christina-morillo-1181622.jpg', 'pexels-kindel-media-7651733.jpg'].map(U10)
const CAMPUS = ['pexels-pixabay-159775-1024x682.jpg', 'pexels-pixabay-256541-1024x682.jpg', 'headway-NWmcp5fE_4M-unsplash-1.jpg'].map(U10)
const PIANO = {
  eternal: SONG('Piano%20Eternal%20Love%20Harmony%205'),
  soul: SONG('Piano%20Beloved%20Soul%203'),
  classical: SONG('Classical%20True%20Love%203'),
  jazz: SONG('Jazz%20Symphony%20of%20Love%201'),
  romance1: SONG('Piano%20Endless%20Romance%201', '1716177325'),
  romance2: SONG('Piano%20Endless%20Romance%202'),
}

const DEFS: Record<string, Def> = {
  'event-formal': {
    title: 'Event Formal', category: 'Acara Umum', music: PIANO.jazz, preview: '1075-e1759891355366.webp',
    text: {
      cover: { label: "Let's Join The Events" },
      couple: { title: 'Make Your Events Enjoyable', intro: 'Bergabunglah dalam konferensi tahunan kami: tiga hari berisi diskusi, lokakarya, dan presentasi bersama para ahli.', groomParents: 'Diselenggarakan oleh AA Printech' },
      story: SPEAKERS,
      event: { titleTop: 'The Yearly Schedule', title: 'Jadwal Acara' },
    },
    demo: { name: 'Digital Conference', events: [{ name: 'Designer Meeting', at: '2027-03-27T08:00:00+08:00', location: HALL }, { name: 'Workshop', at: '2027-03-28T08:00:00+08:00', location: HALL }, { name: 'Presentation Day', at: '2027-03-29T08:00:00+08:00', location: HALL }], gallery: WORK },
  },
  'event-01': {
    title: 'Event 01', category: 'Acara Umum', music: PIANO.jazz, preview: 'event-01-e1759891577660.webp',
    text: {
      cover: { label: '7 Days · 9 Workshops · 13 Speakers' },
      couple: { title: 'Tentang Konferensi', intro: 'Konferensi pemasaran digital untuk pelaku usaha, praktisi, dan mahasiswa. Pelajari strategi terbaru langsung dari para pembicara.', groomParents: 'Overview Event · Think Digital · Event Experience' },
      story: { ...SPEAKERS, titleTop: "Who's Speaking?", title: 'Event Speakers' },
      event: { titleTop: 'Schedule for Event', title: 'Event Schedule' },
    },
    demo: { name: 'Digital Marketing Conference', events: [{ name: 'Event Day 1', at: '2027-12-12T08:00:00+08:00', location: HALL }, { name: 'Event Day 2', at: '2027-12-13T08:00:00+08:00', location: HALL }], gallery: WORK },
  },
  'event-02': {
    title: 'Event 02', category: 'Acara Umum', music: PIANO.jazz, preview: 'event-02-e1759891516338.webp',
    text: {
      cover: { label: 'Upcoming New Event' },
      couple: { titleTop: 'About Event', title: 'Tentang Acara', intro: 'Konferensi pemasaran digital terbesar tahun ini. Amankan tempat Anda sebelum kehabisan.' },
      story: { ...SPEAKERS, title: 'Who Is Speaking', titleTop: 'About Event' },
      event: { titleTop: 'Time Is Running Out', title: 'Book Your Seat Now!' },
    },
    demo: { name: 'Biggest Digital Marketing Conference', events: [{ name: 'Conference Day', at: '2027-12-12T09:00:00+08:00', location: HALL }], gallery: WORK },
  },
  'kajian-islami': {
    title: 'Kajian Islami', category: 'Acara Umum', music: PIANO.eternal, preview: '1067-e1759891492742.webp',
    text: {
      cover: { label: 'Undangan Terbuka', tagline: 'Bersama Ust. Muhammad Levi' },
      couple: { salam: "Assalamu'alaikum Warahmatullahi Wabarakatuh", title: 'Kajian Rutin Bulanan', intro: 'Dengan ini kami mengundang Bapak/Ibu/Saudara(i) untuk menghadiri Kajian Islami yang merupakan agenda rutin setiap bulan.', groomParents: 'Bersama Ust. Muhammad Levi' },
      story: { title: 'Materi Kajian', episodes: [item('Sesi 1', 'Pembukaan & Tilawah'), item('Sesi 2', 'Kajian Utama', 'Pembahasan materi bersama ustadz.'), item('Sesi 3', 'Tanya Jawab & Doa Penutup')] },
      event: { calendarPrefix: 'Kajian' },
      closing: { salam: "Wassalamu'alaikum Warahmatullahi Wabarakatuh" },
    },
    demo: { name: 'Kajian Fiqh Islami', events: [{ name: 'Kajian Islami', at: '2027-12-12T09:30:00+08:00', location: HALL }], gallery: [] },
  },
  'kantor-formal': {
    title: 'Kantor Formal', category: 'Acara Umum', music: PIANO.jazz, preview: '1073-e1759891373650.webp',
    text: {
      cover: { label: 'Undangan Rapat', greeting: 'Ditujukan Kepada:' },
      couple: { titleTop: 'About Event', title: 'Tentang Rapat', intro: 'Kehadiranmu sangat berarti bagi kesuksesan tim kami. Mari bersama-sama membangun kolaborasi yang kuat dan mencapai prestasi luar biasa.' },
      story: { titleTop: 'Event Schedule Plan', title: 'Agenda Rapat', episodes: [item('Sesi 1', 'Pembukaan', 'Sambutan pimpinan dan pengantar agenda.'), item('Sesi 2', 'Evaluasi Kerja', 'Laporan tiap divisi dan pembahasan kendala.'), item('Sesi 3', 'Rencana Tindak Lanjut', 'Target berikutnya dan penutup.')] },
      event: { calendarPrefix: 'Rapat' },
      closing: { message: 'Mohon hadir 15 menit sebelum rapat dimulai.' },
    },
    demo: { name: 'Evaluasi Kerja', events: [{ name: 'Rapat Evaluasi', at: '2027-12-13T09:00:00+08:00', location: 'Ruang Rapat Utama, Jl. Lambung Mangkurat, Banjarmasin' }], gallery: [] },
  },
  'kelulusan-sekolah': {
    title: 'Kelulusan Sekolah', category: 'Acara Umum', music: PIANO.classical, preview: '1071-e1759891427781.webp',
    text: {
      cover: { label: 'Undangan Kelulusan Siswa', tagline: 'Graduation Ceremony', note: '*) Mohon maaf jika ada salah pengejaan nama atau gelar.' },
      couple: { salam: "Assalamu'alaikum Wr. Wb.", title: 'Graduation Ceremony', intro: 'Tanpa mengurangi rasa hormat, kami bermaksud mengundang Bapak/Ibu/Saudara/i pada acara Graduation Ceremony siswa-siswi kami.' },
      story: { episodes: [item('08.00', 'Registrasi & Pembukaan'), item('09.00', 'Prosesi Kelulusan'), item('11.00', 'Ramah Tamah & Foto Bersama')] },
      event: { calendarPrefix: 'Kelulusan' },
      rsvp: { titleTop: '', title: 'Konfirmasi & Doa', description: 'Kirimkan ucapan, doa, dan konfirmasi kehadiran Anda.' },
      closing: { subheading: 'Sampai Jumpa di Acara' },
    },
    demo: { name: 'SMA Islamic Building School', events: [{ name: 'Graduation Ceremony', at: '2027-06-17T08:00:00+08:00', location: HALL }], gallery: [] },
  },
  'pengukuhan-guru-besar': {
    title: 'Pengukuhan Guru Besar', category: 'Acara Umum', music: PIANO.classical, preview: '1068-e1759891477234.webp',
    text: {
      cover: { label: 'Undangan Pengukuhan', tagline: 'Fakultas Ilmu Sosial' },
      couple: { title: 'Rektor Universitas', intro: 'Mengundang dengan hormat Bapak/Ibu/Saudara dalam acara pengukuhan guru besar.', groomParents: 'Universitas Contoh Indonesia' },
      story: { title: 'Susunan Acara Pengukuhan', episodes: [item('1', 'Registrasi Tamu Undangan'), item('2', 'Sambutan Rektor'), item('3', 'Pembacaan Surat Keputusan'), item('4', 'Pengukuhan Guru Besar'), item('5', 'Orasi Ilmiah'), item('6', 'Foto Bersama & Ramah Tamah')] },
      event: { calendarPrefix: 'Pengukuhan', intro: 'Tamu hadir 15 menit sebelum acara dimulai.\nUndangan wajib dibawa dan berlaku untuk 1 orang.' },
      closing: { message: 'Atas perhatian dan kehadirannya, kami ucapkan terima kasih.' },
    },
    demo: { name: 'Guru Besar', events: [{ name: 'Sidang Senat Terbuka', at: '2027-05-24T07:30:00+08:00', location: 'Gedung Aula Kampus, Jl. Brigjen H. Hasan Basri, Banjarmasin' }], gallery: CAMPUS },
  },
  'rapat-formal': {
    title: 'Rapat Formal', category: 'Acara Umum', music: PIANO.jazz, preview: '1074-e1759891394572.webp',
    text: {
      cover: { label: 'Our Company', tagline: 'Strive To Be Greater Company' },
      couple: { titleTop: 'About Office', title: 'Events', intro: 'Kami mengundang Bapak/Ibu untuk menghadiri rapat tahunan perusahaan guna membahas capaian dan rencana ke depan.' },
      story: { titleTop: 'Annual Meeting', title: 'Rangkaian Kegiatan', episodes: [item('Sesi 1', 'Conference Time', 'Laporan tahunan dan sambutan direksi.', WORK[0]), item('Sesi 2', 'Meetup Time', 'Diskusi antar divisi.', WORK[1]), item('Sesi 3', 'Workshop Time', 'Penyusunan rencana kerja bersama.', WORK[2]), item('Sesi 4', 'Presentation Time', 'Presentasi hasil dan penutup.', WORK[3])] },
      event: { calendarPrefix: 'Rapat' },
    },
    demo: { name: 'Annual Meeting', events: [{ name: 'Annual Meeting', at: '2027-01-14T09:00:00+08:00', location: HALL }], gallery: [] },
  },
  reuni: {
    title: 'Reuni', category: 'Acara Umum', music: PIANO.soul, preview: '1072-e1759891827715.webp',
    text: {
      cover: { label: 'You Are Cordially Invited', tagline: 'Celebrating 25th Years' },
      couple: { titleTop: 'Celebrating', title: '25th Years!', intro: 'Mari berkumpul kembali bersama teman-teman lama, melepas rindu, dan berbagi kenangan indah semasa sekolah.' },
      story: { episodes: [item('Sesi 1', 'Registrasi & Temu Kangen'), item('Sesi 2', 'Kilas Balik & Hiburan'), item('Sesi 3', 'Makan Bersama & Foto Angkatan')] },
      event: { titleTop: 'Time Is Running Out', title: 'Where & When', calendarPrefix: '' },
      gallery: { titleTop: '', title: 'Kenangan Kita' },
      closing: { subheading: 'Sampai Jumpa di Acara Reuni', signature: 'Panitia Reuni,' },
    },
    demo: { name: "Reunion Class '99", events: [{ name: 'Reuni Akbar', at: '2027-12-12T10:00:00+08:00', location: HALL }], gallery: ['pexels-emily-ranquist-1205651.jpg'].map(U10) },
  },
  walimatussafar: {
    title: 'Walimatussafar', category: 'Acara Umum', music: PIANO.eternal, preview: '1066-e1759891504341.webp',
    text: {
      cover: { label: 'Walimatussafar', tagline: 'Undangan Tasyakuran Umroh' },
      couple: { salam: "Assalamu'alaikum Wr. Wb.", title: 'Mohon Doa Restu', intro: 'Alhamdulillah, kami diberikan kesempatan oleh Allah SWT untuk menunaikan ibadah umroh tahun ini. Dengan segala kerendahan hati, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dalam acara walimatussafar umroh.' },
      event: { titleTop: 'Yang InsyaAllah Akan Dilaksanakan', title: 'Waktu & Tempat', calendarPrefix: 'Walimatussafar' },
      rsvp: { titleTop: '', title: 'Doa & Ucapan', description: 'Titip doa dan ucapan terbaik Anda, serta konfirmasi kehadiran.' },
      closing: { subheading: 'Atas Kehadiran & Doanya', signature: 'Hormat Saya,', salam: "Wassalamu'alaikum Wr. Wb." },
      storyEnabled: false,
    },
    demo: { name: 'Muhammad Levidio Ramadhan', events: [{ name: 'Walimatussafar Umroh', at: '2027-05-22T15:30:00+08:00', location: 'Rumah Bpk. Dio Achmad, Jl. Lambung Mangkurat No. 21, Banjarmasin' }], gallery: [] },
  },
  'wisuda-kampus': {
    title: 'Wisuda Kampus', category: 'Acara Umum', music: PIANO.romance2, preview: '1070-e1759891327209.webp',
    text: {
      cover: { label: 'Selamat Wisuda', tagline: 'Kepada Wisudawan - Wisudawati' },
      couple: { title: 'Undangan Wisuda', intro: 'Dengan hormat, kami mengundang seluruh wisudawan/ti dan tamu undangan untuk mengikuti acara wisuda.\n\n"Sejarah telah tercipta, kinilah saatnya berjuang menggapai impian untuk kesuksesan."' },
      story: { title: 'Susunan Acara Wisuda', episodes: [item('1', 'Sambutan Rektor'), item('2', 'Prosesi Wisuda'), item('3', 'Pembacaan Janji Lulusan'), item('4', 'Penyerahan Penghargaan'), item('5', 'Pidato Lulusan Terbaik')] },
      event: { calendarPrefix: 'Wisuda', intro: 'Mohon hadir minimal 30 menit sebelum acara dimulai.' },
      closing: { message: 'Demikian undangan ini kami sampaikan. Selamat kepada seluruh wisudawan dan wisudawati.' },
    },
    demo: { name: 'Universitas AAprintech', events: [{ name: 'Gladi Resik', at: '2027-12-10T08:00:00+08:00', location: HALL }, { name: 'Acara Wisuda', at: '2027-12-12T08:00:00+08:00', location: HALL }], gallery: [] },
  },
  'wisuda-mahasiswa': {
    title: 'Wisuda Mahasiswa', category: 'Acara Umum', music: PIANO.romance1, preview: '1069-e1759891450219.webp',
    text: {
      cover: { label: 'Akhirnya Ia Berhasil!', tagline: 'Undangan Syukuran Wisuda' },
      couple: { titleTop: '', title: 'Selamat Wisuda', intro: 'Mengundang dengan hormat Bapak/Ibu/Saudara/i untuk menghadiri syukuran wisuda anak, kakak & adik kami.', groomParents: 'S1 Pend. Bahasa Inggris — Cum Laude\nUniversitas Contoh Indonesia', groomImage: U10('pexels-wildan-zainul-faki-3790492.jpg') },
      event: { titleTop: "You're Invited To", title: 'Graduation Ceremony', calendarPrefix: 'Syukuran Wisuda' },
      rsvp: { titleTop: '', title: 'Ucapan & Doa', description: 'Berikan doa dan ucapan terbaik Anda.' },
      closing: { subheading: 'Atas Kehadiran Dan Doanya', message: 'Selamat wisuda, semoga ilmunya berkah & sukses selalu.', signature: 'Keluarga Besar' },
      nav: { coupleLabel: 'Profil' },
      storyEnabled: false,
      giftEnabled: true,
      gift: { ...LUXURY_BASE.gift, title: 'Kado Wisuda', description: 'Doa Anda merupakan hadiah yang sangat berarti. Namun jika ingin memberi tanda kasih, Anda dapat mengirimkannya secara cashless.', accounts: [{ bankName: 'BCA', accountNumber: '1234567890', accountName: 'Levi Ana' }], giftRecipient: 'Levi Ana' },
    },
    demo: { name: 'Levi Ana, S.Pd', events: [{ name: 'Syukuran Wisuda', at: '2027-12-12T09:00:00+08:00', location: HALL }], gallery: [] },
  },
}

/** Data demo per preset, dipakai seed & pratinjau */
export const ACARA_DEMO: Record<string, Demo> = Object.fromEntries(ACARA_PRESET_IDS.map((id) => [id, DEFS[id].demo]))

/** Gabungkan teks dasar dengan teks khusus tema, per section */
function textOf(presetId: string): Overrides {
  const own = DEFS[presetId].text
  const out = { ...ACARA_BASE, ...own } as Record<string, unknown>
  for (const [key, value] of Object.entries(ACARA_BASE)) {
    const extra = own[key as keyof Overrides]
    if (value && typeof value === 'object' && extra && typeof extra === 'object') out[key] = { ...value, ...extra }
  }
  // Tema tanpa foto contoh tidak menampilkan galeri kosong
  return { ...out, galleryEnabled: DEFS[presetId].demo.gallery.length > 0 } as Overrides
}

export function buildAcaraSchema(presetId: string) {
  const id = ACARA_PRESETS[presetId] ? presetId : 'event-formal'
  return buildArtSchema({
    preset: ACARA_PRESETS[id],
    index: Math.max(0, ACARA_PRESET_IDS.indexOf(id)),
    shared: LUXURY_BASE,
    overrides: textOf(id),
    musicUrl: DEFS[id].music,
    idSuffix: id,
  })
}

const NAMES = new Set(Object.values(DEFS).map((d) => d.title))
export const isAcaraTemplateName = (name: string) => NAMES.has(name)

/** Daftar tema untuk seed: nama, kategori, harga, schema, gambar pratinjau & data demo */
export const ACARA_TEMPLATES = ACARA_PRESET_IDS.map((id, index) => ({
  presetId: id,
  index,
  name: DEFS[id].title,
  category: DEFS[id].category,
  price: 65000,
  schema: buildAcaraSchema(id),
  previewImage: `/katalog/2025/10/${DEFS[id].preview}`,
  demo: DEFS[id].demo,
}))

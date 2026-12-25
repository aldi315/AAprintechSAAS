/**
 * Urutan layar video tutorial (1920×1080). Gambarnya screenshot aplikasi yang dijalankan
 * dengan database contoh; kode QRIS di dalamnya sudah disamarkan.
 */

export const STEPS = ['Daftar', 'Data', 'Template', 'Fitur', 'Desain', 'Bayar', 'Terbit'] as const

export interface Shot {
  image: string
  step: (typeof STEPS)[number]
  caption: string
  frames: number
  /** Titik yang diklik kursor, dalam px CSS saat screenshot (gambar = 1,5×) */
  click?: [number, number]
  /** Titik fokus kamera (px gambar) dan perbesarannya; kosong = seluruh layar */
  focus?: [number, number, number]
}

const FORM: Shot['focus'] = [960, 540, 1]
const DATA: Shot['focus'] = [800, 560, 1.3]
const PICK: Shot['focus'] = [1180, 560, 1.12]
const FEATURE: Shot['focus'] = [1120, 560, 1.14]
const EDITOR: Shot['focus'] = [1130, 520, 1.14]
const PAY: Shot['focus'] = [1130, 560, 1.16]

export const SHOTS: Shot[] = [
  { step: 'Daftar', caption: 'Buka undangan.aaprintech.com, lalu buat akun gratis', image: '01-daftar-kosong', frames: 55, focus: FORM },
  { step: 'Daftar', caption: 'Isi nama, email, dan password', image: '02-daftar-nama', frames: 30, focus: FORM },
  { step: 'Daftar', caption: 'Isi nama, email, dan password', image: '03-daftar-isi', frames: 50, focus: FORM, click: [934, 532] },
  { step: 'Daftar', caption: 'Masuk ke dashboard, klik Buat undangan', image: '04-dashboard', frames: 60, click: [894, 32] },

  { step: 'Data', caption: 'Pilih jenis acara dan isi nama mempelai', image: '05-data-kosong', frames: 50, focus: DATA, click: [447, 516] },
  { step: 'Data', caption: 'Pilih jenis acara dan isi nama mempelai', image: '06-data-nama1', frames: 35, focus: DATA, click: [746, 516] },
  { step: 'Data', caption: 'Alamat undangan terisi otomatis', image: '07-data-isi', frames: 70, focus: [800, 620, 1.3], click: [402, 637] },

  { step: 'Template', caption: 'Lebih dari 150 pilihan template', image: '08-template', frames: 65, focus: PICK, click: [596, 336] },
  { step: 'Template', caption: 'Cari tema yang disukai, misalnya Adat Minang', image: '09-template-cari', frames: 50, focus: PICK, click: [373, 349] },
  { step: 'Template', caption: 'Harga terlihat langsung di ringkasan', image: '10-template-pilih', frames: 65, focus: PICK, click: [1096, 593] },

  { step: 'Fitur', caption: 'Tambah fitur bila perlu: QR Check-in untuk buku tamu', image: '11-fitur', frames: 60, focus: FEATURE, click: [434, 372] },
  { step: 'Fitur', caption: 'Dan Filter Selfie untuk Story para tamu', image: '12-fitur-qr', frames: 50, focus: FEATURE, click: [758, 372] },
  { step: 'Fitur', caption: 'Total biaya dihitung otomatis', image: '13-fitur-dua', frames: 75, focus: FEATURE, click: [1096, 645] },

  { step: 'Desain', caption: 'Desain sendiri, dengan pratinjau langsung', image: '14-editor', frames: 70, focus: EDITOR, click: [1005, 188] },
  { step: 'Desain', caption: 'Ubah judul sampul sesuka hati', image: '15-sampul', frames: 45, focus: EDITOR, click: [1056, 278] },
  { step: 'Desain', caption: 'Perubahannya langsung terlihat di pratinjau', image: '16-label', frames: 50, focus: EDITOR, click: [1056, 374] },
  { step: 'Desain', caption: 'Perubahannya langsung terlihat di pratinjau', image: '17-kalimat', frames: 65, focus: EDITOR, click: [1005, 188] },
  { step: 'Desain', caption: 'Tampilkan atau sembunyikan bagian undangan', image: '18-bagian', frames: 55, focus: EDITOR, click: [1176, 336] },
  { step: 'Desain', caption: 'Atur urutan bagian dengan tombol panah', image: '19-cerita-on', frames: 55, focus: EDITOR, click: [1143, 475] },
  { step: 'Desain', caption: 'Sudah pas? Simpan dan lanjut bayar', image: '20-urut', frames: 60, focus: [1130, 600, 1.14], click: [955, 662] },

  { step: 'Bayar', caption: 'Ringkasan pesanan: template dan fitur yang dipilih', image: '21-bayar', frames: 75, focus: PAY },
  { step: 'Bayar', caption: 'Bayar dengan QRIS dari bank atau e-wallet apa saja', image: '22-qris', frames: 75, focus: PAY },
  { step: 'Bayar', caption: 'Isi nama pengirim, lalu unggah bukti bayar', image: '24-form-isi', frames: 70, focus: PAY },
  { step: 'Bayar', caption: 'Kirim bukti bayar', image: '25-bukti', frames: 55, focus: PAY, click: [1018, 467] },
  { step: 'Bayar', caption: 'Admin memeriksa pembayaranmu', image: '26-terkirim', frames: 75, focus: PAY },

  { step: 'Terbit', caption: 'Setelah dikonfirmasi, statusnya lunas', image: '27-lunas', frames: 65, focus: PAY, click: [895, 518] },
  { step: 'Terbit', caption: 'Terbitkan undangan', image: '28-konfirmasi', frames: 55, focus: [960, 520, 1.35], click: [747, 470] },
  { step: 'Terbit', caption: 'Selesai! Undangan siap dibagikan ke tamu', image: '29-terbit', frames: 75, focus: PAY },
]

/** Daftar aktivitas yang dicatat beserta teksnya di halaman Log Aktivitas. */
export const ACTIVITIES = {
  'auth.login': 'Masuk',
  'auth.logout': 'Keluar',
  'auth.registered': 'Mendaftar akun',
  'auth.password-changed': 'Mengganti password',
  'auth.password-reset': 'Membuat password baru lewat Lupa password',

  'wedding.created': 'Membuat undangan',
  'wedding.updated': 'Mengubah data undangan',
  'wedding.events': 'Mengubah jadwal acara',
  'wedding.design': 'Mengubah desain undangan',
  'wedding.template': 'Mengganti template undangan',
  'wedding.features': 'Mengubah fitur undangan',
  'wedding.filter': 'Mengubah Filter Selfie undangan',
  'wedding.published': 'Menerbitkan undangan',
  'wedding.unpublished': 'Menjadikan undangan draft',
  'wedding.archived': 'Menonaktifkan undangan',
  'wedding.extended': 'Mengubah masa aktif undangan',
  'wedding.deleted': 'Menghapus undangan',

  'guest.added': 'Menambah tamu',
  'guest.deleted': 'Menghapus tamu',
  'guest.message': 'Mengubah teks pengantar',
  'guest.sent': 'Mengirim undangan ke tamu',
  'checkin.enabled': 'Mengaktifkan buku tamu',
  'checkin.disabled': 'Mematikan buku tamu',
  'wish.deleted': 'Menghapus ucapan tamu',

  'media.uploaded': 'Mengunggah foto atau lagu',
  'media.deleted': 'Menghapus foto atau lagu',

  'payment.started': 'Memulai pembayaran online',
  'payment.proof': 'Mengirim bukti bayar',
  'payment.online-paid': 'Pembayaran online diterima',
  'payment.online-refunded': 'Pembayaran online dikembalikan',
  'payment.approved': 'Menerima bukti bayar',
  'payment.rejected': 'Menolak bukti bayar',
  'payment.marked-paid': 'Menandai undangan lunas',
  'payment.marked-unpaid': 'Membatalkan status lunas',

  'payout.requested': 'Mengajukan pencairan saldo',
  'payout.paid': 'Mentransfer pencairan reseller',
  'payout.rejected': 'Menolak pencairan reseller',

  'order.submitted': 'Mengirim form pemesanan',
  'order.converted': 'Membuat undangan dari pesanan',
  'order.deleted': 'Menghapus pesanan',

  'user.created': 'Membuat akun pengguna',
  'user.updated': 'Mengubah akun pengguna',
  'user.disabled': 'Menonaktifkan pengguna',
  'user.enabled': 'Mengaktifkan pengguna',
  'user.deleted': 'Menghapus pengguna',
  'reseller.enabled': 'Mengaktifkan reseller',
  'reseller.disabled': 'Menonaktifkan reseller',

  'store.updated': 'Mengubah pengaturan toko',
  'settings.updated': 'Mengubah pengaturan situs',
  'template.created': 'Membuat template',
  'template.updated': 'Mengubah template',
  'template.deleted': 'Menghapus template',
  'print.created': 'Menambah desain cetak',
  'print.updated': 'Mengubah desain cetak',
  'print.deleted': 'Menghapus desain cetak',
  'video.created': 'Menambah undangan video',
  'video.updated': 'Mengubah undangan video',
  'video.deleted': 'Menghapus undangan video',
  'filter.created': 'Membuat filter pesanan',
  'filter.updated': 'Mengubah filter pesanan',
  'filter.deleted': 'Menghapus filter pesanan',
} as const

export type ActivityAction = keyof typeof ACTIVITIES

export const activityLabel = (action: string): string => ACTIVITIES[action as ActivityAction] ?? action

export const ACTIVITY_ROLES = [
  { key: 'semua', label: 'Semua' },
  { key: 'pelanggan', label: 'Pelanggan', role: 'MEMBER' },
  { key: 'reseller', label: 'Reseller', role: 'RESELLER' },
  { key: 'admin', label: 'Admin', role: 'SUPER_ADMIN' },
] as const

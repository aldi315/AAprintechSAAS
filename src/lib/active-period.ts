/**
 * SHARED LIB — Masa aktif undangan berbayar (aman dipakai di client).
 * Dihitung sejak pertama kali dipublikasikan: 6 bulan, atau 1 bulan setelah acara terakhir bila lebih lama.
 * Setelah itu undangan tertutup untuk tamu; hanya admin yang bisa memperpanjangnya.
 * Sama dengan yang tertulis di halaman Syarat dan ketentuan.
 */
const ACTIVE_MONTHS = 6
const MONTHS_AFTER_EVENT = 1
/** Acara lebih jauh dari ini ditolak: tanggal karangan akan memperpanjang masa aktif tanpa batas */
const MAX_EVENT_MONTHS = 24

/** Pilihan lama perpanjangan oleh admin */
export const EXTEND_MONTHS = [1, 3, 6, 12] as const

type EventTime = { startTime: Date | string; endTime?: Date | string | null }

/** 31 Agustus + 6 bulan = 28 Februari, bukan 3 Maret */
function addMonths(date: Date, months: number): Date {
  const result = new Date(date)
  result.setUTCDate(1)
  result.setUTCMonth(result.getUTCMonth() + months)
  const lastDay = new Date(Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0)).getUTCDate()
  result.setUTCDate(Math.min(date.getUTCDate(), lastDay))
  return result
}

export interface ActivePeriod {
  price: number
  publishedAt: Date | string | null
  extendedUntil: Date | string | null
  events: EventTime[]
}

/** null = belum pernah dipublikasikan, atau undangan gratis (tanpa batas masa aktif). */
export function activeUntil(wedding: ActivePeriod): Date | null {
  if (!wedding.publishedAt || !(wedding.price > 0)) return null
  const ends = wedding.events.map((e) => addMonths(new Date(e.endTime ?? e.startTime), MONTHS_AFTER_EVENT).getTime())
  if (wedding.extendedUntil) ends.push(new Date(wedding.extendedUntil).getTime())
  return new Date(Math.max(addMonths(new Date(wedding.publishedAt), ACTIVE_MONTHS).getTime(), ...ends))
}

const wibDay = (time: number) => Math.floor((time + 7 * 3_600_000) / 86_400_000)

/** Hari terakhir masih aktif sampai tengah malam WIB, sesuai tanggal yang ditampilkan */
export const hasEnded = (until: Date | string | null, now = Date.now()) => until !== null && wibDay(new Date(until).getTime()) < wibDay(now)

export const isExpired = (wedding: ActivePeriod, now = Date.now()) => hasEnded(activeUntil(wedding), now)

/** Undangan yang sudah berakhir diperpanjang dari hari ini, yang masih aktif dari tanggal berakhirnya */
export const extendFrom = (until: Date | null, months: number, now = Date.now()) => addMonths(new Date(Math.max(until?.getTime() ?? now, now)), months)

export const EVENT_TOO_FAR = 'Tanggal acara paling jauh 2 tahun sejak undangan dipublikasikan. Periksa lagi tahunnya, atau hubungi admin bila tanggalnya memang benar.'
export const EXPIRED = 'Masa aktif undangan ini sudah berakhir, jadi jadwalnya tidak bisa diganti. Hubungi admin untuk memperpanjangnya.'

export function eventTooFar(events: { startTime: Date }[], publishedAt: Date | null, now = Date.now()): boolean {
  const limit = addMonths(publishedAt ?? new Date(now), MAX_EVENT_MONTHS)
  return events.some((e) => e.startTime > limit)
}

export const formatDay = (date: Date | string) =>
  new Date(date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' })

/** Mis. "Aktif sampai 24 Juni 2027" */
export function activeLabel(until: Date | string): string {
  return hasEnded(until) ? `Masa aktif berakhir ${formatDay(until)}` : `Aktif sampai ${formatDay(until)}`
}

/** Pesan sebelum publish: hanya admin yang bisa membatalkannya. */
export function publishWarning({ locked, paid, publishedBefore }: { locked: boolean; paid: boolean; publishedBefore: boolean }): string {
  return [
    'Undangan akan bisa dibuka semua tamu.',
    paid && !publishedBefore && 'Masa aktif 6 bulan mulai dihitung hari ini, dan setelah berakhir undangan tertutup untuk tamu.',
    locked && 'Setelah publish, undangan tidak bisa di-unpublish, dan nama serta alamatnya tidak bisa diganti kecuali lewat admin. Isi lainnya tetap bisa diedit.',
  ].filter(Boolean).join(' ')
}

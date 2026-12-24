/**
 * SHARED LIB — Masa aktif undangan berbayar (aman dipakai di client).
 * Dihitung sejak pertama kali dipublikasikan: 6 bulan, atau 1 bulan setelah acara terakhir bila lebih lama.
 * Sama dengan yang tertulis di halaman Syarat dan ketentuan.
 */
const ACTIVE_MONTHS = 6
const MONTHS_AFTER_EVENT = 1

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

/** null = belum pernah dipublikasikan, atau undangan gratis (tanpa batas masa aktif). */
export function activeUntil(wedding: { price: number; publishedAt: Date | string | null; events: EventTime[] }): Date | null {
  if (!wedding.publishedAt || !(wedding.price > 0)) return null
  const ends = wedding.events.map((e) => addMonths(new Date(e.endTime ?? e.startTime), MONTHS_AFTER_EVENT).getTime())
  return new Date(Math.max(addMonths(new Date(wedding.publishedAt), ACTIVE_MONTHS).getTime(), ...ends))
}

/** Mis. "Aktif sampai 24 Juni 2027" */
export function activeLabel(until: Date | string): string {
  const date = new Date(until)
  const day = date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' })
  return date.getTime() < Date.now() ? `Masa aktif berakhir ${day}` : `Aktif sampai ${day}`
}

/** Pesan sebelum publish: hanya admin yang bisa membatalkannya. */
export function publishWarning({ locked, paid, publishedBefore }: { locked: boolean; paid: boolean; publishedBefore: boolean }): string {
  return [
    'Undangan akan bisa dibuka semua tamu.',
    paid && !publishedBefore && 'Masa aktif 6 bulan mulai dihitung hari ini.',
    locked && 'Setelah publish, undangan tidak bisa di-unpublish, dan nama serta alamatnya tidak bisa diganti kecuali lewat admin. Isi lainnya tetap bisa diedit.',
  ].filter(Boolean).join(' ')
}

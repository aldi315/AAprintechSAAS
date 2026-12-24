/**
 * SHARED LIB — Buku tamu digital (aman dipakai di client).
 */
export const MAX_PEOPLE = 20

export interface CheckInGuest {
  id: string
  name: string
  /** Jawaban RSVP tamu */
  attendance: string
  /** Jumlah orang yang datang; sebelum datang berisi jumlah dari RSVP */
  people: number
  /** null = belum datang */
  arrivedAt: string | null
}

export interface CheckInTotals {
  /** Tamu di daftar */
  guests: number
  /** Tamu yang sudah datang */
  arrived: number
  /** Jumlah orang yang sudah datang */
  people: number
}

/** QR tamu berisi kodenya saja supaya cepat terbaca; QR berisi tautan undangan pribadi juga diterima. */
export function codeFromQr(text: string): string {
  const match = /[?&]code=([^&#]+)/.exec(text)
  try {
    return (match ? decodeURIComponent(match[1]) : text).trim()
  } catch {
    return ''
  }
}

export const arrivalTime = (iso: string, timeZone: string) =>
  new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone })

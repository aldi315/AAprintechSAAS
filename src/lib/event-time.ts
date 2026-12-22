/**
 * Konversi waktu acara: form memakai tanggal + jam lokal zona undangan (WIB/WITA/WIT),
 * database menyimpan UTC. Zona Indonesia tidak memakai musim panas, jadi offset tetap.
 */
export const TIMEZONES = [
  { value: 'Asia/Jakarta', label: 'WIB', offset: 7 },
  { value: 'Asia/Makassar', label: 'WITA', offset: 8 },
  { value: 'Asia/Jayapura', label: 'WIT', offset: 9 },
] as const

export function tzOffset(timezone: string): number {
  return TIMEZONES.find((t) => t.value === timezone)?.offset ?? 7
}

export function tzLabel(timezone: string): string {
  return TIMEZONES.find((t) => t.value === timezone)?.label ?? 'WIB'
}

/** ISO UTC → { date: 'YYYY-MM-DD', time: 'HH:mm' } di zona undangan */
export function toLocalParts(iso: string | null | undefined, timezone: string): { date: string; time: string } {
  if (!iso) return { date: '', time: '' }
  const d = new Date(new Date(iso).getTime() + tzOffset(timezone) * 3600_000)
  const s = d.toISOString()
  return { date: s.slice(0, 10), time: s.slice(11, 16) }
}

/** Tanggal + jam lokal → Date UTC (null bila tidak lengkap/tidak valid) */
export function fromLocalParts(date: string, time: string, timezone: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return null
  const utc = Date.parse(`${date}T${time}:00Z`)
  if (Number.isNaN(utc)) return null
  return new Date(utc - tzOffset(timezone) * 3600_000)
}

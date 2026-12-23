/**
 * SHARED LIB — Pembatas percobaan (di memori, untuk satu proses server).
 *
 * Aplikasi berjalan sebagai satu container; hitungan hilang saat restart.
 * Bila nanti dijalankan lebih dari satu container, pindahkan ke database/Redis.
 */
type Bucket = { count: number; resetAt: number }
export type LimitRule = { key: string; max: number }

const WINDOW_MS = 15 * 60 * 1000
const MAX_BUCKETS = 20_000

// globalThis: Route Handler & Server Action bisa memuat salinan modul yang berbeda
const store = globalThis as unknown as { __rateBuckets?: Map<string, Bucket> }
const buckets = (store.__rateBuckets ??= new Map<string, Bucket>())

/**
 * Catat satu percobaan. Dihitung SEBELUM password diperiksa supaya percobaan
 * yang dikirim bersamaan tidak lolos. false = salah satu batas sudah habis.
 */
export function takeAttempt(rules: LimitRule[], now = Date.now()): boolean {
  if (buckets.size > MAX_BUCKETS) {
    for (const [key, b] of buckets) if (b.resetAt <= now) buckets.delete(key)
  }
  const current = rules.map(({ key, max }) => {
    const found = buckets.get(key)
    const bucket = found && found.resetAt > now ? found : { count: 0, resetAt: now + WINDOW_MS }
    return { key, max, bucket }
  })
  if (current.some(({ bucket, max }) => bucket.count >= max)) return false
  for (const { key, bucket } of current) {
    bucket.count++
    buckets.set(key, bucket)
  }
  return true
}

/** Batalkan satu hitungan, untuk percobaan yang berhasil atau gagal karena gangguan server. */
export function refundAttempt(rules: LimitRule[]): void {
  for (const { key } of rules) {
    const bucket = buckets.get(key)
    if (bucket && bucket.count > 0) bucket.count--
  }
}

/** Hapus hitungan, mis. setelah berhasil masuk. */
export function clearAttempts(keys: string[]): void {
  for (const key of keys) buckets.delete(key)
}

/**
 * Alamat IP pengunjung. Yang dipakai adalah entri TERAKHIR X-Forwarded-For karena
 * itu yang ditulis reverse proxy (Caddy); entri sebelumnya bisa dipalsukan pengunjung.
 */
export function clientIp(forwardedFor: string | null | undefined): string {
  return forwardedFor?.split(',').pop()?.trim() || 'unknown'
}

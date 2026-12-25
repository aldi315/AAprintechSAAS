/**
 * SHARED LIB — Gambar pratinjau saat tautan undangan dibagikan (WhatsApp, Facebook).
 */
import { siteUrl } from '@/lib/site-url'

type Section = { type: string; props?: Record<string, unknown> }

/** Asal foto contoh bawaan template; contoh di /katalog tidak lolos karena bukan /uploads atau https */
const SAMPLE_HOSTS = new Set(['images.unsplash.com', 'res.cloudinary.com'])
/** Tempat foto unggahan; harus terdaftar juga di images.remotePatterns (next.config.ts) */
const UPLOAD_HOSTS = new Set(['bucket.nextgeneration.id', 'files.nextgeneration.id'])
/** Foto sampul paling mewakili undangan, lalu tokohnya, lalu galeri */
const ORDER = ['cover', 'hero', 'couple', 'gallery', 'story', 'closing']

function photosIn(value: unknown, key = ''): string[] {
  if (typeof value === 'string') return /image|photo|foto/i.test(key) && value ? [value] : []
  if (Array.isArray(value)) return value.flatMap((v) => photosIn(v, key))
  if (value && typeof value === 'object') return Object.entries(value).flatMap(([k, v]) => photosIn(v, k))
  return []
}

/** Foto pertama milik pelanggan; foto contoh dari template dilewati. */
export function ownPhoto(config: unknown, templateConfig: unknown, extra: (string | null | undefined)[] = []): string | null {
  const sections = ((config as { sections?: Section[] } | null)?.sections ?? [])
  const samples = new Set(photosIn((templateConfig as { sections?: unknown } | null)?.sections))
  const candidates = [
    ...extra,
    ...ORDER.flatMap((name) => sections.filter((s) => s.type.split('_')[0] === name).flatMap((s) => photosIn(s.props))),
  ]
  return candidates.find((url): url is string => {
    if (!url || samples.has(url)) return false
    if (/^\/uploads\//.test(url)) return true
    try {
      const { protocol, hostname } = new URL(url)
      return protocol === 'https:' && !SAMPLE_HOSTS.has(hostname)
    } catch {
      return false
    }
  }) ?? null
}

/** WhatsApp sering tidak menampilkan gambar di atas ±600 KB, jadi foto unggahan (sampai 5 MB) diperkecil. */
export function sharePhotoUrl(url: string): string {
  const local = url.startsWith('/')
  if (!local && !UPLOAD_HOSTS.has(new URL(url).hostname)) return url
  return `${siteUrl()}/_next/image?url=${encodeURIComponent(url)}&w=1200&q=75`
}

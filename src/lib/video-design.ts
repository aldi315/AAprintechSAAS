/** Undangan video: aturan data (murni data, dipakai server dan client). */
import { z } from 'zod'
import { isLogoUrl } from '@/lib/reseller-store'

/** Saran kategori di form admin. Admin boleh menulis kategori lain. */
export const VIDEO_CATEGORIES = ['Pernikahan', 'Khitanan', 'Aqiqah', 'Ulang Tahun']

export const MAX_VIDEO_MB = 100
export const MAX_VIDEO_SIZE = MAX_VIDEO_MB * 1024 * 1024
export const VIDEO_FORMAT_ERROR = 'Format video tidak dikenali. Gunakan file MP4.'

const address = (message: string) => z.string().trim().max(1000).refine(isLogoUrl, message)
const pixels = z.number().int().min(1).max(20000)

export const VideoDesignSchema = z.object({
  name: z.string().trim().min(2, 'Nama desain minimal 2 huruf.').max(80, 'Nama desain maksimal 80 huruf.'),
  category: z.string().trim().min(2, 'Kategori wajib diisi.').max(60, 'Kategori maksimal 60 huruf.'),
  description: z.string().trim().max(1000, 'Keterangan maksimal 1.000 huruf.'),
  price: z.number().int().min(0, 'Harga tidak boleh minus.').max(100_000_000, 'Harga maksimal Rp 100.000.000.'),
  videoUrl: address('Alamat video tidak valid.'),
  coverImage: address('Alamat gambar tidak valid.'),
  width: pixels,
  height: pixels,
  duration: z.number().int().min(1, 'Video terlalu pendek.').max(3600, 'Video maksimal 1 jam.'),
  active: z.boolean(),
})
export type VideoDesignInput = z.infer<typeof VideoDesignSchema>

export const videoPrice = (price: number) => (price > 0 ? `Rp ${price.toLocaleString('id-ID')}` : 'Tanya harga')

/** 84 → "1:24" */
export const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`

/**
 * MP4 dikenali dari isi file. Kotak "ftyp" juga dipakai foto HEIC, lagu M4A, dan video MOV dari iPhone,
 * yang tidak bisa diputar sebagai video di semua browser.
 */
export function isMp4(head: Uint8Array): boolean {
  if (head.length < 12) return false
  const text = String.fromCharCode(...head.subarray(4, 12))
  return text.startsWith('ftyp') && /^(isom|iso\d|mp4\d|avc1|dash|M4V.|MSNV)$/.test(text.slice(4))
}

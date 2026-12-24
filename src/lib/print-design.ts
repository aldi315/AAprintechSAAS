/** Undangan cetak: aturan data dan susunan flipbook (murni data, dipakai server dan client). */
import { z } from 'zod'
import { isLogoUrl } from '@/lib/reseller-store'

/** Urutan seri di katalog. Admin boleh menulis seri lain; seri itu tampil setelah daftar ini. */
export const PRINT_SERIES = ['Seri AA', 'Seri SAA - Sabuk', 'Seri SEMP - Semi Amplop', 'Seri AAMP - Amplop', 'Seri AAK - Khitanan', 'Seri K - Single']

export const FOLDS = [
  { value: 'side', label: 'Ke samping, seperti buku' },
  { value: 'top', label: 'Ke atas, seperti kalender' },
] as const
export type Fold = (typeof FOLDS)[number]['value']

export const MAX_PAGES = 24

const image = z.string().trim().max(1000).refine(isLogoUrl, 'Alamat gambar tidak valid.')
const pixels = z.number().int().min(1).max(20000)

export const PagesSchema = z.array(z.object({ url: image, width: pixels, height: pixels }))
  .min(1, 'Unggah minimal 1 gambar halaman.')
  .max(MAX_PAGES, `Maksimal ${MAX_PAGES} gambar halaman.`)
export type PrintPage = z.infer<typeof PagesSchema>[number]

export const PrintDesignSchema = z.object({
  name: z.string().trim().min(2, 'Nama desain minimal 2 huruf.').max(80, 'Nama desain maksimal 80 huruf.'),
  series: z.string().trim().min(2, 'Seri wajib diisi.').max(60, 'Seri maksimal 60 huruf.'),
  description: z.string().trim().max(1000, 'Keterangan maksimal 1.000 huruf.'),
  coverImage: image,
  pages: PagesSchema,
  fold: z.enum(['side', 'top']),
  active: z.boolean(),
})
export type PrintDesignInput = z.infer<typeof PrintDesignSchema>

/** Isi kolom Json; data yang rusak dianggap kosong supaya halaman tetap terbuka */
export const parsePages = (value: unknown): PrintPage[] => {
  const parsed = PagesSchema.safeParse(value)
  return parsed.success ? parsed.data : []
}

const seriesRank = (s: string) => {
  const i = PRINT_SERIES.indexOf(s)
  return i < 0 ? PRINT_SERIES.length : i
}
export const comparePrint = (a: { series: string; name: string }, b: { series: string; name: string }) =>
  seriesRank(a.series) - seriesRank(b.series) ||
  a.series.localeCompare(b.series, 'id') ||
  a.name.localeCompare(b.name, 'id', { numeric: true })

/** Satu sisi buku. `part`: gambar bentangan dipotong dua di lipatan; 'full' = satu gambar satu sisi. */
export interface Side { url: string; part: 'first' | 'second' | 'full' }
/** Dua sisi yang terlihat bersamaan: kiri/kanan, atau atas/bawah bila dibuka ke atas */
export interface View { first: Side | null; second: Side | null }
export interface Book {
  views: View[]
  /** lebar : tinggi satu sisi */
  ratio: number
  /** Ada sampul dan bagian dalam terbentang; false = lembaran utuh yang dibalik satu per satu */
  folded: boolean
}

/**
 * Susun gambar menjadi buku. Gambar yang memuat dua sisi (bagian dalam yang terbentang) dikenali dari bentuknya,
 * jadi admin cukup mengunggah depan, dalam, dan belakang seperti file dari desainer.
 * Bila semua gambar sama bentuknya, tidak ada yang dipotong: tiap gambar satu lembar utuh.
 */
export function buildBook(pages: PrintPage[], fold: Fold): Book {
  if (pages.length === 0) return { views: [], ratio: 0.7, folded: false }
  // Bentangan selalu memanjang searah lipatan: melebar bila dibuka ke samping, meninggi bila ke atas
  const stretch = (p: PrintPage) => (fold === 'side' ? p.width / p.height : p.height / p.width)
  const all = pages.map(stretch)
  const min = Math.min(...all)
  const isSpread = (p: PrintPage) => stretch(p) >= min * 1.6

  // Sisi pertama kosong: sampul depan berada di sisi kedua, persis seperti buku yang tertutup
  const sides: (Side | null)[] = []
  for (const p of pages) {
    if (isSpread(p)) {
      if (sides.length % 2) sides.push(null)
      sides.push({ url: p.url, part: 'first' }, { url: p.url, part: 'second' })
    } else {
      if (sides.length === 0) sides.push(null)
      sides.push({ url: p.url, part: 'full' })
    }
  }
  if (sides.length % 2) sides.push(null)

  const views: View[] = []
  for (let i = 0; i < sides.length; i += 2) views.push({ first: sides[i], second: sides[i + 1] })

  const spread = pages.find(isSpread)
  const { width, height } = spread ?? pages[0]
  const ratio = (width / height) * (!spread ? 1 : fold === 'side' ? 0.5 : 2)
  return { views, ratio, folded: !!spread }
}

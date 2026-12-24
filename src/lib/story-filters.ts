import { z } from 'zod'

/**
 * Katalog Filter Selfie: bingkai 9:16 yang dipasang di atas kamera browser.
 * Meta menutup filter pihak ketiga di dalam Instagram (14 Januari 2025), jadi filter ini dibuka
 * lewat tautan atau QR, lalu fotonya dibagikan tamu ke Instagram Story.
 * Gambarnya ada di presentation/components/filter/frames.ts dengan kunci `slug`.
 */
export const STORY_FILTERS = [
  { slug: 'mawar-blush', name: 'Mawar Blush', style: 'Bunga', description: 'Rangkaian mawar merah muda di kedua sudut bawah.' },
  { slug: 'gapura-emas', name: 'Gapura Emas', style: 'Elegan', description: 'Lengkung emas ganda dengan daun halus.' },
  { slug: 'daun-zaitun', name: 'Daun Zaitun', style: 'Rustic', description: 'Dedaunan hijau menjuntai dari sisi atas.' },
  { slug: 'malam-berkah', name: 'Malam Berkah', style: 'Islami', description: 'Kubah biru malam, lentera, dan bulan sabit.' },
  { slug: 'polaroid-kenangan', name: 'Polaroid Kenangan', style: 'Retro', description: 'Bingkai foto instan dengan tulisan tangan.' },
  { slug: 'garis-putih', name: 'Garis Putih', style: 'Minimalis', description: 'Garis tipis dan huruf besar, tanpa hiasan.' },
  { slug: 'senja-boho', name: 'Senja Boho', style: 'Boho', description: 'Matahari terakota dan rumput pampas.' },
  { slug: 'sakura', name: 'Sakura', style: 'Bunga', description: 'Dahan sakura dengan kelopak berguguran.' },
  { slug: 'kilau-emas', name: 'Kilau Emas', style: 'Mewah', description: 'Taburan serbuk emas di atas dan bawah foto.' },
  { slug: 'lingkar-bunga', name: 'Lingkar Bunga', style: 'Bunga', description: 'Foto di dalam lingkaran bunga krem dan persik.' },
  { slug: 'strip-film', name: 'Strip Film', style: 'Retro', description: 'Tepi rol film klasik untuk foto bergaya bioskop.' },
  { slug: 'kawung', name: 'Kawung', style: 'Adat', description: 'Pita batik kawung cokelat sogan dan emas.' },
] as const

export type StoryFilter = (typeof STORY_FILTERS)[number]
export type FilterSlug = StoryFilter['slug']

export const findFilter = (slug: string) => STORY_FILTERS.find((f) => f.slug === slug)

/** Filter milik pemesan: desain dari katalog dengan nama dan tanggalnya */
export const FilterOrderSchema = z.object({
  names: z.string().trim().min(2, 'Nama minimal 2 huruf.').max(40, 'Nama maksimal 40 huruf.'),
  eventDate: z.iso.date('Tanggal acara wajib diisi.'),
  design: z.string().refine((s) => Boolean(findFilter(s)), 'Pilih desain filter.'),
  active: z.boolean(),
})
export type FilterOrderInput = z.infer<typeof FilterOrderSchema>

export const filterOrderPath = (slug: string) => `/filter/${slug}`

/** "2027-02-14" → "14 Februari 2027" */
export const longDate = (iso: string) =>
  iso ? new Date(`${iso}T00:00:00Z`).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : ''

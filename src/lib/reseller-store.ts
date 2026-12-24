/**
 * Homepage Katalog reseller: domain.com/<slug-reseller>
 * Hanya menampilkan katalog template (harga jual reseller) dengan gaya reseller.
 * Pengaturan tampilan disimpan di Reseller.settings.store.
 */

/** Path tingkat atas milik aplikasi — tidak boleh dipakai sebagai slug reseller */
export const RESERVED_SLUGS = new Set([
  'admin', 'api', 'billing', 'buku-tamu', 'dashboard', 'form', 'invitation', 'login', 'logout', 'lupa-password',
  'onboarding', 'pemeliharaan', 'preview', 'register', 'reseller', 'unauthorized', 'katalog', 'toko', 'undangan',
  'about', 'tentang', 'harga', 'pricing', 'kontak', 'contact', 'help', 'bantuan', 'privacy', 'kebijakan-privasi',
  'terms', 'syarat', 'syarat-ketentuan', 'static', 'public', 'assets', 'images', 'favicon.ico', 'robots.txt', 'sitemap.xml',
  'undangan-cetak', 'cetak', 'filter-selfie', 'filter', 'undangan-video', 'video', 'layanan',
])

export const isReservedSlug = (slug: string) => RESERVED_SLUGS.has(slug.toLowerCase())

/** Desain Homepage Katalog yang bisa dipilih reseller di menu Pengaturan */
export const STORE_LAYOUTS = [
  { key: 'klasik', label: 'Klasik', description: 'Terang dan rapi, kartu dengan tombol jelas' },
  { key: 'elegan', label: 'Elegan', description: 'Latar gelap, huruf serif, kesan mewah' },
  { key: 'modern', label: 'Modern', description: 'Blok warna besar dan kolase template' },
  { key: 'minimalis', label: 'Minimalis', description: 'Putih bersih, gambar besar, tanpa hiasan' },
] as const
export type StoreLayout = (typeof STORE_LAYOUTS)[number]['key']
export const isStoreLayout = (v: unknown): v is StoreLayout => STORE_LAYOUTS.some((l) => l.key === v)

export interface StoreSettings {
  tagline: string
  logoUrl: string
  primaryColor: string
  layout: StoreLayout
  /** false = harga tidak ditampilkan di katalog */
  showPrices: boolean
}

/** Logo: link http(s) hasil unggahan (S3) atau file unggahan lokal (/uploads/...) */
export const isLogoUrl = (v: string) => /^https?:\/\//i.test(v) || /^\/(?!\/)[\w./-]+$/.test(v)

export const DEFAULT_STORE_COLOR = '#B8860B'

export function storeSettingsOf(settings: unknown): StoreSettings {
  const s = (settings && typeof settings === 'object' ? (settings as Record<string, unknown>).store : null) as
    | Partial<StoreSettings>
    | null
  const color = typeof s?.primaryColor === 'string' && /^#[0-9a-f]{6}$/i.test(s.primaryColor) ? s.primaryColor : DEFAULT_STORE_COLOR
  return {
    tagline: typeof s?.tagline === 'string' ? s.tagline : '',
    logoUrl: typeof s?.logoUrl === 'string' && isLogoUrl(s.logoUrl) ? s.logoUrl : '',
    primaryColor: color,
    layout: isStoreLayout(s?.layout) ? s.layout : 'klasik',
    showPrices: s?.showPrices !== false,
  }
}

/** Harga yang disembunyikan tidak ikut dikirim ke browser */
export const withPrices = <T extends { price: number }>(templates: T[], show: boolean): (Omit<T, 'price'> & { price: number | null })[] =>
  templates.map((t) => ({ ...t, price: show ? t.price : null }))

/** Alamat toko untuk ditampilkan, mis. saas.aaprintech.com/toko-bunga */
export function storeAddress(slug: string): string {
  const root = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'aaprintech.com'
  return `${root}/${slug}`
}

/** Teks di atas warna toko: gelap untuk warna terang, putih untuk warna gelap */
export function readableOn(hex: string): string {
  const n = parseInt(hex.slice(1), 16)
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]
  return 0.299 * r + 0.587 * g + 0.114 * b > 160 ? '#1A1206' : '#FFFFFF'
}

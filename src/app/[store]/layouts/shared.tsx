'use client'
/**
 * Bagian bersama untuk semua desain Homepage Katalog.
 */
import { useMemo, useState } from 'react'
import { ImageOff } from 'lucide-react'
import type { PublicTemplate } from '@/application/queries/catalog.queries'
import { templatePreviewPath } from '@/lib/template-slug'

/** price null = harga disembunyikan reseller */
export type StoreTemplate = Omit<PublicTemplate, 'price'> & { price: number | null }

export interface CatalogProps {
  businessName: string
  tagline: string
  logoUrl: string
  color: string
  templates: StoreTemplate[]
  /** Alamat form pemesanan toko; kosong = tombol Pesan tidak ditampilkan */
  orderPath: string
}

export const DEFAULT_TAGLINE = 'Pilih desain undangan digital favorit Anda dan lihat contohnya langsung.'

export const formatPrice = (price: number) => (price > 0 ? `Rp ${price.toLocaleString('id-ID')}` : 'Gratis')
export const naturalCompare = (a: string, b: string) => a.localeCompare(b, 'id', { numeric: true, sensitivity: 'base' })
export const orderHref = (orderPath: string, templateId: string) => `${orderPath}?template=${templateId}`
export const previewHref = (templateName: string) => templatePreviewPath(templateName)

/** Teks di atas warna toko: gelap untuk warna terang, putih untuk warna gelap */
export function readableOn(hex: string): string {
  const n = parseInt(hex.slice(1), 16)
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]
  return 0.299 * r + 0.587 * g + 0.114 * b > 160 ? '#1A1206' : '#FFFFFF'
}

/** Pencarian + filter kategori, urut nama alami (Premium 2 sebelum Premium 10) */
export function useCatalog(templates: StoreTemplate[]) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const categories = useMemo(() => [...new Set(templates.map((t) => t.category))].sort(naturalCompare), [templates])
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    return templates
      .filter((t) => !category || t.category === category)
      .filter((t) => !q || t.name.toLowerCase().includes(q) || t.category.toLowerCase().includes(q))
      .sort((a, b) => naturalCompare(a.name, b.name))
  }, [templates, query, category])
  return { query, setQuery, category, setCategory, categories, shown }
}

/** Logo reseller; bila kosong/gagal dimuat → huruf awal nama bisnis di atas warna toko */
export function BrandMark({
  logoUrl,
  businessName,
  color,
  className = 'h-9 w-9 rounded-xl text-base',
  imgClassName = 'h-9 w-auto max-w-[140px]',
}: {
  logoUrl: string
  businessName: string
  color: string
  className?: string
  imgClassName?: string
}) {
  const [failed, setFailed] = useState(false)
  if (logoUrl && !failed) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={logoUrl} alt={businessName} onError={() => setFailed(true)} className={`${imgClassName} object-contain`} />
  }
  return (
    <span className={`flex shrink-0 items-center justify-center font-bold ${className}`} style={{ background: color, color: readableOn(color) }}>
      {businessName.trim().charAt(0).toUpperCase()}
    </span>
  )
}

export function TemplateImage({ t, className = '' }: { t: StoreTemplate; className?: string }) {
  if (!t.previewImage) {
    return (
      <span className={`flex h-full w-full items-center justify-center opacity-50 ${className}`}>
        <ImageOff className="h-8 w-8" />
      </span>
    )
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={t.previewImage} alt={t.name} loading="lazy" className={`h-full w-full object-cover ${className}`} />
}

export function EmptyResult({ className = '' }: { className?: string }) {
  return <p className={`py-20 text-center ${className}`}>Template tidak ditemukan.</p>
}

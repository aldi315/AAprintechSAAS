'use client'
import { useMemo, useState } from 'react'
import Link from 'next/link'
import { Eye, ImageOff, Plus, Search } from 'lucide-react'
import { templatePreviewPath } from '@/lib/template-slug'

export interface GalleryTemplate {
  id: string
  name: string
  price: number
  previewImage: string | null
  category: string
}

const naturalCompare = (a: string, b: string) => a.localeCompare(b, 'id', { numeric: true, sensitivity: 'base' })
const formatPrice = (price: number) => (price > 0 ? `Rp ${price.toLocaleString('id-ID')}` : 'Gratis')

export function TemplateGallery({ templates }: { templates: GalleryTemplate[] }) {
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

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <div className="relative max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari template…"
            className="w-full rounded-lg border border-border bg-card py-2 pl-9 pr-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="group" aria-label="Filter kategori">
          {['', ...categories].map((c) => (
            <button
              key={c || 'semua'}
              type="button"
              onClick={() => setCategory(c)}
              aria-pressed={category === c}
              className={`shrink-0 rounded-full border px-3 py-1 text-sm font-medium transition ${
                category === c
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-card text-muted-foreground hover:text-foreground'
              }`}
            >
              {c || 'Semua'}
            </button>
          ))}
        </div>
      </div>

      {shown.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted-foreground">Template tidak ditemukan.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
          {shown.map((t) => (
            <li key={t.id} className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition hover:border-primary/50 hover:shadow-md">
              <a href={templatePreviewPath(t.name)} target="_blank" rel="noopener noreferrer" className="relative block aspect-square overflow-hidden bg-muted">
                {t.previewImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={t.previewImage} alt={t.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
                ) : (
                  <span className="flex h-full items-center justify-center text-muted-foreground">
                    <ImageOff className="h-8 w-8" />
                  </span>
                )}
                <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-semibold text-slate-700 shadow-sm">
                  {t.category}
                </span>
              </a>
              <div className="flex flex-1 flex-col gap-3 p-3">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-foreground">{t.name}</p>
                  <p className="text-sm font-semibold text-primary">{formatPrice(t.price)}</p>
                </div>
                <div className="mt-auto grid grid-cols-2 gap-2">
                  <a
                    href={templatePreviewPath(t.name)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-border px-2 py-1.5 text-xs font-medium text-foreground hover:bg-muted"
                  >
                    <Eye className="h-3.5 w-3.5" /> Contoh
                  </a>
                  <Link
                    href={`/dashboard/weddings/new?template=${t.id}`}
                    className="inline-flex items-center justify-center gap-1 rounded-lg bg-primary px-2 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
                  >
                    <Plus className="h-3.5 w-3.5" /> Pakai
                  </Link>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

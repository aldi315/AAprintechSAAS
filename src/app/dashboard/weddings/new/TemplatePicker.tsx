'use client'
/**
 * TemplatePicker — pilih template lewat kartu bergambar (pratinjau), dengan
 * pencarian & filter kategori. Nilai terpilih dikirim lewat input hidden.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, ImageOff, Search } from 'lucide-react'

export interface TemplateOption {
  id: string
  name: string
  category: { name: string } | null
  /** null = harga disembunyikan reseller */
  price: number | null
  previewImage?: string | null
}

const formatPrice = (price: number | null) => price === null ? '' : (price > 0 ? `Rp ${price.toLocaleString('id-ID')}` : 'Gratis')
const naturalCompare = (a: string, b: string) => a.localeCompare(b, 'id', { numeric: true, sensitivity: 'base' })

export function TemplatePicker({ templates, name = 'templateId', value, onChange }: {
  templates: TemplateOption[]
  name?: string
  value: string
  onChange: (id: string) => void
}) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')

  const categories = useMemo(
    () => [...new Set(templates.map((t) => t.category?.name ?? 'Lainnya'))].sort(naturalCompare),
    [templates],
  )

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    return templates
      .filter((t) => !category || (t.category?.name ?? 'Lainnya') === category)
      .filter((t) => !q || t.name.toLowerCase().includes(q) || (t.category?.name ?? '').toLowerCase().includes(q))
      .sort((a, b) => naturalCompare(a.name, b.name))
  }, [templates, query, category])

  const selected = templates.find((t) => t.id === value)

  // Template yang sudah dipilih dari halaman Template (?template=) digulir ke tampilan sekali saat dibuka
  const selectedRef = useRef<HTMLButtonElement>(null)
  const [initialId] = useState(value)
  useEffect(() => {
    if (initialId) selectedRef.current?.scrollIntoView({ block: 'center' })
  }, [initialId])

  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-between gap-3">
        <span className="block text-sm font-medium text-slate-700">Template</span>
        {selected && (
          <span className="text-xs text-slate-500 truncate">
            Dipilih: <strong className="text-slate-800">{selected.name}</strong>{selected.price !== null && ` · ${formatPrice(selected.price)}`}
          </span>
        )}
      </div>
      <input type="hidden" name={name} value={value} required />

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari template…"
          className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 placeholder:text-slate-400 text-sm outline-none focus:border-[#C8A882] focus:ring-1 focus:ring-[#C8A882]/20"
        />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
        {['', ...categories].map((c) => (
          <button
            key={c || 'all'}
            type="button"
            onClick={() => setCategory(c)}
            className={`shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
              category === c ? 'border-primary bg-primary text-primary-foreground' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {c || 'Semua'}
          </button>
        ))}
      </div>

      <div>
        {shown.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-500">Tidak ada template yang cocok.</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
            {shown.map((t) => {
              const active = t.id === value
              return (
                <button
                  key={t.id}
                  ref={t.id === initialId ? selectedRef : undefined}
                  type="button"
                  onClick={() => onChange(t.id)}
                  aria-pressed={active}
                  className={`group relative overflow-hidden rounded-lg border text-left transition-all ${
                    active ? 'border-primary ring-2 ring-primary/40' : 'border-slate-200 hover:border-slate-300 hover:shadow-sm'
                  }`}
                >
                  <div className="relative aspect-square bg-slate-100">
                    {t.previewImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={t.previewImage} alt={t.name} loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform group-hover:scale-[1.03]" />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center text-slate-300"><ImageOff className="w-8 h-8" /></div>
                    )}
                    {active && (
                      <span className="absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground shadow">
                        <Check className="w-4 h-4" />
                      </span>
                    )}
                  </div>
                  <div className="p-2.5">
                    <p className="text-sm font-semibold text-slate-800 truncate">{t.name}</p>
                    <p className="text-xs text-slate-500 truncate">{t.category?.name ?? 'Lainnya'}</p>
                    <p className="mt-1 text-xs font-semibold text-slate-800">{formatPrice(t.price)}</p>
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

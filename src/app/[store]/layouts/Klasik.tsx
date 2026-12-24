'use client'
/** Desain Klasik — terang, rapi, kartu dengan tombol jelas */
import { Eye, Search, Send } from 'lucide-react'
import { BrandMark, DEFAULT_TAGLINE, EmptyResult, TemplateImage, formatPrice, orderHref, previewHref, readableOn, useCatalog, type CatalogProps } from './shared'

export function Klasik({ businessName, tagline, logoUrl, color, templates, orderPath }: CatalogProps) {
  const { query, setQuery, category, setCategory, categories, shown } = useCatalog(templates)
  const onColor = readableOn(color)
  const tint = `color-mix(in srgb, ${color} 10%, white)`
  const soft = `color-mix(in srgb, ${color} 22%, white)`

  return (
    <div className="min-h-screen bg-white text-slate-900" style={{ ['--store' as string]: color }}>
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
          <BrandMark logoUrl={logoUrl} businessName={businessName} color={color} />
          <span className="truncate text-base font-bold tracking-tight">{businessName}</span>
        </div>
      </header>

      <section style={{ background: `linear-gradient(180deg, ${tint} 0%, #ffffff 100%)` }}>
        <div className="mx-auto max-w-6xl px-4 pb-10 pt-12 sm:px-6 sm:pt-16">
          <p className="text-sm font-semibold uppercase tracking-[0.18em]" style={{ color }}>Katalog undangan digital</p>
          <h1 className="mt-3 max-w-[22ch] text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">{businessName}</h1>
          <p className="mt-4 max-w-[60ch] text-base leading-relaxed text-slate-600 sm:text-lg">{tagline || DEFAULT_TAGLINE}</p>
          <p className="mt-6 text-sm text-slate-500">{templates.length} template tersedia</p>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <div className="sticky top-16 z-20 -mx-4 space-y-3 bg-white/95 px-4 py-4 backdrop-blur sm:-mx-6 sm:px-6">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari template…"
              className="w-full rounded-full border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-[var(--store)] focus:ring-2 focus:ring-[color-mix(in_srgb,var(--store)_25%,transparent)]"
            />
          </div>
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="group" aria-label="Filter kategori">
            {['', ...categories].map((c) => {
              const active = category === c
              return (
                <button
                  key={c || 'semua'}
                  type="button"
                  onClick={() => setCategory(c)}
                  aria-pressed={active}
                  className="shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition"
                  style={active ? { background: color, borderColor: color, color: onColor } : { background: '#fff', borderColor: '#e2e8f0', color: '#475569' }}
                >
                  {c || 'Semua'}
                </button>
              )
            })}
          </div>
        </div>

        {shown.length === 0 ? (
          <EmptyResult className="text-slate-500" />
        ) : (
          <ul className="mt-4 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
            {shown.map((t) => (
              <li key={t.id} className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:shadow-lg">
                <a href={previewHref(t.name)} target="_blank" rel="noopener noreferrer" className="relative block aspect-square overflow-hidden text-slate-500" style={{ background: soft }}>
                  <TemplateImage t={t} className="transition duration-500 group-hover:scale-[1.03]" />
                  <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 shadow-sm">{t.category}</span>
                </a>
                <div className="flex flex-1 flex-col gap-3 p-3 sm:p-4">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{t.name}</p>
                    {t.price !== null && <p className="text-sm font-bold" style={{ color }}>{formatPrice(t.price)}</p>}
                  </div>
                  <div className="mt-auto grid gap-2">
                    {orderPath && (
                      <a
                        href={orderHref(orderPath, t.id)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold transition hover:brightness-95"
                        style={{ background: color, color: onColor }}
                      >
                        <Send className="h-4 w-4" /> Pesan
                      </a>
                    )}
                    <a
                      href={previewHref(t.name)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold transition ${orderPath ? 'border border-slate-200 text-slate-700 hover:bg-slate-50' : 'hover:brightness-95'}`}
                      style={orderPath ? undefined : { background: color, color: onColor }}
                    >
                      <Eye className="h-4 w-4" /> Lihat contoh
                    </a>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>

      <footer className="border-t border-slate-200 py-8 text-center text-sm text-slate-500">© {new Date().getFullYear()} {businessName}</footer>
    </div>
  )
}

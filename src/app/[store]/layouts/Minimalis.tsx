'use client'
/** Desain Minimalis — putih bersih, gambar besar, tanpa hiasan */
import { Search } from 'lucide-react'
import { BrandMark, DEFAULT_TAGLINE, EmptyResult, TemplateImage, formatPrice, orderHref, previewHref, useCatalog, type CatalogProps } from './shared'

const serif = 'font-(family-name:--font-store-serif)'

export function Minimalis({ businessName, tagline, logoUrl, color, templates, orderPath }: CatalogProps) {
  const { query, setQuery, category, setCategory, categories, shown } = useCatalog(templates)

  return (
    <div className="min-h-screen bg-white text-neutral-900" style={{ ['--store' as string]: color }}>
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-6 sm:px-8">
        <span className="flex min-w-0 items-center gap-3">
          <BrandMark logoUrl={logoUrl} businessName={businessName} color={color} className="h-7 w-7 rounded-full text-xs" imgClassName="h-8 w-auto max-w-[120px]" />
          <span className="truncate text-sm font-medium tracking-wide">{businessName}</span>
        </span>
        <span className="shrink-0 text-xs text-neutral-400">{templates.length} desain</span>
      </header>

      <section className="mx-auto max-w-6xl px-5 pb-12 pt-10 sm:px-8 sm:pt-20">
        <h1 className={`${serif} max-w-[16ch] text-5xl font-normal leading-[1.02] tracking-tight sm:text-7xl`}>
          Undangan digital, <em style={{ color }}>sederhana</em> dan berkesan.
        </h1>
        <p className="mt-6 max-w-[52ch] text-base leading-relaxed text-neutral-500">{tagline || DEFAULT_TAGLINE}</p>
      </section>

      <main className="mx-auto max-w-6xl px-5 pb-24 sm:px-8">
        <div className="flex flex-col gap-4 border-t border-neutral-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <nav className="-mx-1 flex gap-x-5 gap-y-3 overflow-x-auto px-1 pb-2 text-sm [scrollbar-width:none] sm:flex-wrap sm:overflow-visible" aria-label="Filter kategori">
            {['', ...categories].map((c) => {
              const active = category === c
              return (
                <button
                  key={c || 'semua'}
                  type="button"
                  onClick={() => setCategory(c)}
                  aria-pressed={active}
                  className={`shrink-0 transition ${active ? 'font-semibold text-neutral-900 underline decoration-2 underline-offset-8' : 'text-neutral-400 hover:text-neutral-900'}`}
                  style={active ? { textDecorationColor: color } : undefined}
                >
                  {c || 'Semua'}
                </button>
              )
            })}
          </nav>
          <label className="relative w-full shrink-0 sm:w-56">
            <span className="sr-only">Cari template</span>
            <Search className="pointer-events-none absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari"
              className="w-full border-b border-neutral-200 bg-transparent py-1.5 pl-6 text-sm outline-none focus:border-neutral-900"
            />
          </label>
        </div>

        {shown.length === 0 ? (
          <EmptyResult className="text-neutral-400" />
        ) : (
          <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-8 sm:gap-y-14 md:grid-cols-3">
            {shown.map((t) => (
              <li key={t.id}>
                <a href={previewHref(t.name)} target="_blank" rel="noopener noreferrer" className="group block">
                  <span className="block aspect-square overflow-hidden bg-neutral-100 text-neutral-400">
                    <TemplateImage t={t} className="transition duration-700 group-hover:scale-[1.03] group-hover:opacity-90" />
                  </span>
                  <span className="mt-3 flex items-baseline justify-between gap-3">
                    <span className="truncate text-sm font-medium group-hover:underline group-hover:underline-offset-4">{t.name}</span>
                    {t.price !== null && <span className="shrink-0 text-sm text-neutral-500">{formatPrice(t.price)}</span>}
                  </span>
                  <span className="mt-0.5 block text-xs text-neutral-400">{t.category} · Lihat contoh →</span>
                </a>
                {orderPath && (
                  <a
                    href={orderHref(orderPath, t.id)}
                    className="mt-3 block rounded-md border border-neutral-900 py-2 text-center text-sm font-medium transition hover:bg-neutral-900 hover:text-white"
                  >
                    Pesan
                  </a>
                )}
              </li>
            ))}
          </ul>
        )}
      </main>

      <footer className="mx-auto flex max-w-6xl justify-between border-t border-neutral-200 px-5 py-8 text-xs text-neutral-400 sm:px-8">
        <span>{businessName}</span>
        <span>© {new Date().getFullYear()}</span>
      </footer>
    </div>
  )
}

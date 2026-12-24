'use client'
/** Desain Modern — blok warna besar, kolase template, sidebar kategori */
import { ArrowRight, Search } from 'lucide-react'
import { BrandMark, DEFAULT_TAGLINE, EmptyResult, TemplateImage, formatPrice, orderHref, previewHref, readableOn, useCatalog, type CatalogProps } from './shared'

export function Modern({ businessName, tagline, logoUrl, color, templates, orderPath }: CatalogProps) {
  const { query, setQuery, category, setCategory, categories, shown } = useCatalog(templates)
  const onColor = readableOn(color)
  const collage = templates.filter((t) => t.previewImage).slice(0, 3)

  const chip = (c: string) => {
    const active = category === c
    return (
      <button
        key={c || 'semua'}
        type="button"
        onClick={() => setCategory(c)}
        aria-pressed={active}
        className={`shrink-0 rounded-xl px-3.5 py-2 text-left text-sm font-semibold transition lg:w-full ${active ? '' : 'text-slate-600 hover:bg-white'}`}
        style={active ? { background: color, color: onColor } : undefined}
      >
        {c || 'Semua template'}
      </button>
    )
  }

  return (
    <div className="min-h-screen bg-[#F4F3EF] text-slate-900" style={{ ['--store' as string]: color }}>
      <section style={{ background: color, color: onColor }}>
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex h-16 items-center gap-3">
            <span className="rounded-xl bg-white p-1">
              <BrandMark logoUrl={logoUrl} businessName={businessName} color={color} className="h-8 w-8 rounded-lg text-sm" imgClassName="h-8 w-auto max-w-[120px]" />
            </span>
            <span className="truncate font-bold">{businessName}</span>
          </div>

          <div className="grid items-center gap-10 pb-14 pt-8 lg:grid-cols-[1.1fr_1fr] lg:pb-20 lg:pt-12">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.2em] opacity-75">Undangan digital</p>
              <h1 className="mt-3 text-4xl font-extrabold leading-[1.02] tracking-tight sm:text-6xl">{businessName}</h1>
              <p className="mt-5 max-w-[48ch] text-base leading-relaxed opacity-85 sm:text-lg">{tagline || DEFAULT_TAGLINE}</p>
              <div className="mt-8 flex gap-8">
                <div>
                  <p className="text-3xl font-extrabold">{templates.length}</p>
                  <p className="text-sm opacity-75">template</p>
                </div>
                <div>
                  <p className="text-3xl font-extrabold">{categories.length}</p>
                  <p className="text-sm opacity-75">kategori</p>
                </div>
              </div>
              <a
                href="#katalog"
                className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-bold text-slate-900 shadow-sm transition hover:gap-3"
              >
                Lihat katalog <ArrowRight className="h-4 w-4" />
              </a>
            </div>

            {collage.length > 0 && (
              <div className="relative mx-auto hidden h-80 w-full max-w-md lg:block" aria-hidden>
                {collage.map((t, i) => (
                  <span
                    key={t.id}
                    className="absolute w-56 overflow-hidden rounded-3xl border-4 border-white bg-white shadow-2xl"
                    style={{
                      left: `${[0, 30, 15][i]}%`,
                      top: `${[8, 0, 30][i]}%`,
                      transform: `rotate(${[-8, 6, -2][i]}deg)`,
                      zIndex: [1, 2, 3][i],
                    }}
                  >
                    <span className="block aspect-square">
                      <TemplateImage t={t} />
                    </span>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <main id="katalog" className="mx-auto grid max-w-6xl scroll-mt-4 grid-cols-[minmax(0,1fr)] gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[13rem_minmax(0,1fr)]">
        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <label className="relative block">
            <span className="sr-only">Cari template</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari…"
              className="w-full rounded-xl border-0 bg-white py-2.5 pl-9 pr-3 text-sm shadow-sm outline-none ring-1 ring-slate-200 focus:ring-2 focus:ring-[var(--store)]"
            />
          </label>
          <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 lg:flex-col lg:overflow-visible" role="group" aria-label="Filter kategori">
            {['', ...categories].map(chip)}
          </div>
        </aside>

        <div>
          <p className="mb-4 text-sm font-semibold text-slate-500">
            {shown.length} template{category ? ` · ${category}` : ''}
          </p>
          {shown.length === 0 ? (
            <EmptyResult className="text-slate-500" />
          ) : (
            <ul className="grid grid-cols-2 gap-4 sm:gap-5 xl:grid-cols-3">
              {shown.map((t) => (
                <li key={t.id} className="rounded-3xl bg-white p-2 shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
                  <a href={previewHref(t.name)} target="_blank" rel="noopener noreferrer" className="group block">
                    <span className="relative block aspect-square overflow-hidden rounded-2xl bg-slate-100 text-slate-400">
                      <TemplateImage t={t} className="transition duration-500 group-hover:scale-105" />
                      {t.price !== null && (
                        <span className="absolute bottom-2 left-2 rounded-full px-2.5 py-1 text-xs font-bold shadow" style={{ background: color, color: onColor }}>
                          {formatPrice(t.price)}
                        </span>
                      )}
                    </span>
                    <span className="flex items-center justify-between gap-2 px-2 pb-1 pt-3">
                      <span className="min-w-0">
                        <span className="block truncate font-bold">{t.name}</span>
                        <span className="block truncate text-xs text-slate-500">{t.category}</span>
                      </span>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 transition group-hover:bg-[var(--store)] group-hover:text-[color:var(--on-store)]" style={{ ['--on-store' as string]: onColor }}>
                        <ArrowRight className="h-4 w-4" />
                      </span>
                    </span>
                  </a>
                  {orderPath && (
                    <a
                      href={orderHref(orderPath, t.id)}
                      className="mt-2 block rounded-2xl py-2.5 text-center text-sm font-bold transition hover:brightness-95"
                      style={{ background: color, color: onColor }}
                    >
                      Pesan
                    </a>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>

      <footer className="py-8 text-center text-sm font-semibold text-slate-500">© {new Date().getFullYear()} {businessName}</footer>
    </div>
  )
}

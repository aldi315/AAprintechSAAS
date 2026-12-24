'use client'
/** Desain Elegan — latar gelap, huruf serif, garis tipis, kesan mewah */
import { ArrowUpRight, Search } from 'lucide-react'
import { BrandMark, DEFAULT_TAGLINE, EmptyResult, TemplateImage, formatPrice, orderHref, previewHref, useCatalog, type CatalogProps } from './shared'

const serif = 'font-(family-name:--font-store-serif)'

export function Elegan({ businessName, tagline, logoUrl, color, templates, orderPath }: CatalogProps) {
  const { query, setQuery, category, setCategory, categories, shown } = useCatalog(templates)
  // Warna aksen dicampur putih agar tetap terbaca di latar gelap, sekalipun warna toko gelap
  const accent = `color-mix(in srgb, ${color} 65%, #F3E9D8)`
  const line = `color-mix(in srgb, ${color} 35%, transparent)`

  return (
    <div className="min-h-screen bg-[#100E0C] text-[#EFE7DA]" style={{ ['--accent' as string]: accent }}>
      <header className="border-b" style={{ borderColor: line }}>
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-center px-4">
          <span className={`${serif} text-sm uppercase tracking-[0.35em] text-[#EFE7DA]/70`}>Katalog Undangan Digital</span>
        </div>
      </header>

      <section className="px-4 pb-14 pt-16 text-center sm:pt-24">
        <div className="mx-auto flex max-w-3xl flex-col items-center">
          <BrandMark
            logoUrl={logoUrl}
            businessName={businessName}
            color={color}
            className={`h-16 w-16 rounded-full text-2xl ${serif}`}
            imgClassName="h-16 w-auto max-w-[200px]"
          />
          <div className="mt-8 flex items-center gap-4" aria-hidden>
            <span className="h-px w-12" style={{ background: accent }} />
            <span className="h-1.5 w-1.5 rotate-45" style={{ background: accent }} />
            <span className="h-px w-12" style={{ background: accent }} />
          </div>
          <h1 className={`${serif} mt-6 text-5xl font-medium leading-[1.05] sm:text-7xl`}>{businessName}</h1>
          <p className={`${serif} mt-5 max-w-[46ch] text-xl italic leading-relaxed text-[#EFE7DA]/70`}>{tagline || DEFAULT_TAGLINE}</p>
          <p className="mt-8 text-xs uppercase tracking-[0.3em]" style={{ color: accent }}>{templates.length} desain pilihan</p>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
        <div className="flex flex-col items-center gap-6 border-y py-6" style={{ borderColor: line }}>
          <nav className="flex max-w-full gap-x-6 gap-y-3 overflow-x-auto px-1 pb-1 [scrollbar-width:none] sm:flex-wrap sm:justify-center sm:overflow-visible" aria-label="Filter kategori">
            {['', ...categories].map((c) => {
              const active = category === c
              return (
                <button
                  key={c || 'semua'}
                  type="button"
                  onClick={() => setCategory(c)}
                  aria-pressed={active}
                  className={`shrink-0 border-b pb-1 text-xs uppercase tracking-[0.22em] transition ${active ? '' : 'border-transparent text-[#EFE7DA]/55 hover:text-[#EFE7DA]'}`}
                  style={active ? { color: accent, borderColor: accent } : undefined}
                >
                  {c || 'Semua'}
                </button>
              )
            })}
          </nav>
          <label className="relative w-full max-w-xs">
            <span className="sr-only">Cari template</span>
            <Search className="pointer-events-none absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-[#EFE7DA]/45" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari template"
              className={`${serif} w-full border-b border-[#EFE7DA]/20 bg-transparent py-2 pl-7 text-lg italic text-[#EFE7DA] outline-none placeholder:text-[#EFE7DA]/40 focus:border-[var(--accent)]`}
            />
          </label>
        </div>

        {shown.length === 0 ? (
          <EmptyResult className={`${serif} text-xl italic text-[#EFE7DA]/60`} />
        ) : (
          <ul className="mt-12 grid grid-cols-2 gap-x-5 gap-y-12 sm:gap-x-8 md:grid-cols-3">
            {shown.map((t) => (
              <li key={t.id}>
                <a href={previewHref(t.name)} target="_blank" rel="noopener noreferrer" className="group block text-center">
                  <span className="block border p-2 transition group-hover:border-[var(--accent)]" style={{ borderColor: line }}>
                    <span className="block aspect-square overflow-hidden bg-[#1B1815] text-[#EFE7DA]">
                      <TemplateImage t={t} className="transition duration-700 group-hover:scale-[1.04]" />
                    </span>
                  </span>
                  <span className="mt-4 block text-[10px] uppercase tracking-[0.28em] text-[#EFE7DA]/50">{t.category}</span>
                  <span className={`${serif} mt-1 block text-2xl leading-tight`}>{t.name}</span>
                  {t.price !== null && <span className="mt-1 block text-sm tracking-wide" style={{ color: accent }}>{formatPrice(t.price)}</span>}
                  <span className="mt-3 inline-flex items-center gap-1 text-xs uppercase tracking-[0.22em] text-[#EFE7DA]/70 transition group-hover:text-[var(--accent)]">
                    Lihat contoh <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </a>
                {orderPath && (
                  <a
                    href={orderHref(orderPath, t.id)}
                    className="mt-4 block border border-[var(--accent)] py-2.5 text-center text-xs uppercase tracking-[0.22em] text-[var(--accent)] transition hover:bg-[var(--accent)] hover:text-[#100E0C]"
                  >
                    Pesan
                  </a>
                )}
              </li>
            ))}
          </ul>
        )}
      </main>

      <footer className={`${serif} border-t py-10 text-center text-lg italic text-[#EFE7DA]/50`} style={{ borderColor: line }}>
        {businessName} · {new Date().getFullYear()}
      </footer>
    </div>
  )
}

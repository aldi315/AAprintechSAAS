'use client'
import { useState } from 'react'
import Link from 'next/link'
import type { PublicTemplate } from '@/application/queries/catalog.queries'

const COUPLES = [['Raka', 'Ayu'], ['Dimas', 'Sekar'], ['Arya', 'Nadia'], ['Bayu', 'Laras'], ['Adit', 'Aulia']]

const formatPrice = (price: number) =>
  price > 0 ? `Rp ${price.toLocaleString('id-ID')}` : 'Gratis'

function TemplateCover({ template, index }: { template: PublicTemplate; index: number }) {
  if (template.previewImage) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={template.previewImage} alt={`Pratinjau template ${template.name}`} className="absolute inset-0 h-full w-full object-cover" />
    )
  }

  // Tanpa gambar pratinjau: sampul mini dengan warna tema template itu sendiri
  const { background, primary, text } = template.colors
  const [a, b] = COUPLES[index % COUPLES.length]
  return (
    <div className="absolute inset-0 flex items-center justify-center p-5" style={{ background }}>
      <div
        className="flex h-full w-full flex-col items-center justify-center rounded-[1.1rem] border text-center"
        style={{ borderColor: `${primary}66` }}
      >
        <p className="text-[10px] tracking-[0.25em]" style={{ color: primary }}>PERNIKAHAN</p>
        <p className="mt-3 text-3xl font-bold leading-tight" style={{ color: primary }}>
          {a}
          <span className="block text-xl font-medium" style={{ color: text }}>&amp;</span>
          {b}
        </p>
        <p className="mt-4 text-xs" style={{ color: text }}>Sabtu, 14 Februari 2027</p>
      </div>
    </div>
  )
}

export function TemplateCatalog({ templates }: { templates: PublicTemplate[] }) {
  const categories = Array.from(new Set(templates.map((t) => t.category)))
  const [active, setActive] = useState<string | null>(null)
  const visible = active ? templates.filter((t) => t.category === active) : templates

  if (templates.length === 0) {
    return <p className="mt-14 text-[#F1E3BF]">Katalog template sedang disiapkan.</p>
  }

  const chip = (label: string, value: string | null, count: number) => {
    const selected = active === value
    return (
      <button
        key={label}
        type="button"
        onClick={() => setActive(value)}
        aria-pressed={selected}
        className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
          selected ? 'bg-[#E2B21C] text-[#24170A]' : 'bg-white/10 text-[#F1E3BF] hover:bg-white/15'
        }`}
      >
        {label} <span className="tabular-nums opacity-70">{count}</span>
      </button>
    )
  }

  return (
    <>
      <div className="mt-10 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter kategori template">
        {chip('Semua', null, templates.length)}
        {categories.map((c) => chip(c, c, templates.filter((t) => t.category === c).length))}
      </div>

      <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
        {visible.map((tpl) => (
          <li key={tpl.id}>
            <div className="relative aspect-[3/4] overflow-hidden rounded-[1.5rem] bg-[#24170A] shadow-[0_24px_40px_-24px_rgba(0,0,0,0.6)]">
              <TemplateCover template={tpl} index={templates.indexOf(tpl)} />
            </div>
            <div className="mt-4 flex items-baseline justify-between gap-2">
              <h3 className="truncate font-semibold">{tpl.name}</h3>
              <span className="shrink-0 text-sm text-[#E0C27A]">{formatPrice(tpl.price)}</span>
            </div>
            <p className="text-sm text-[#F1E3BF]/70">{tpl.category}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link
                href={`/preview/${tpl.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-white/20"
              >
                Lihat contoh
              </Link>
              <Link
                href="/register"
                className="rounded-full px-4 py-2 text-sm font-medium text-[#E2B21C] underline decoration-[#E2B21C]/40 underline-offset-4 hover:decoration-[#E2B21C]"
              >
                Pakai template
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}

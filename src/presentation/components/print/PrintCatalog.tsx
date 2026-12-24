'use client'
import { useState } from 'react'
import Link from 'next/link'
import type { PrintDesignCard } from '@/application/queries/print-design.queries'

export function PrintCard({ design }: { design: PrintDesignCard }) {
  return (
    <Link href={`/undangan-cetak/${design.slug}`} className="group block rounded-[1.5rem] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B8860B]">
      <span className="relative block aspect-square overflow-hidden rounded-[1.5rem] bg-[#EFE3C4] shadow-[0_24px_40px_-28px_rgba(58,37,8,0.7)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={design.coverImage}
          alt=""
          loading="lazy"
          className="absolute inset-0 h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:transition-none"
        />
      </span>
      <span className="mt-4 block font-semibold text-[#3A2508]">{design.name}</span>
      <span className="block text-sm text-[#6B5A40]">{design.series}</span>
      <span className="mt-3 inline-block rounded-full bg-[#3A2508] px-4 py-2 text-sm font-medium text-white transition-colors group-hover:bg-[#573A12]">
        Buka desain
      </span>
    </Link>
  )
}

export function PrintCatalog({ designs }: { designs: PrintDesignCard[] }) {
  const series = [...new Set(designs.map((d) => d.series))]
  const [active, setActive] = useState<string | null>(null)
  const visible = active ? designs.filter((d) => d.series === active) : designs

  if (designs.length === 0) {
    return <p className="mt-12 rounded-3xl bg-[#FFF7DB] px-6 py-10 text-[#4A3A22]">Katalog undangan cetak sedang disiapkan. Silakan kembali lagi nanti.</p>
  }

  const chip = (label: string, value: string | null, count: number) => (
    <button
      key={label}
      type="button"
      aria-pressed={active === value}
      onClick={() => setActive(value)}
      className={`shrink-0 rounded-full px-4 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8860B] ${
        active === value ? 'bg-[#E2B21C] text-[#24170A]' : 'bg-[#3A2508]/[0.07] text-[#4A3A22] hover:bg-[#3A2508]/[0.13]'
      }`}
    >
      {label} <span className="tabular-nums opacity-70">{count}</span>
    </button>
  )

  return (
    <>
      <div className="mt-10 flex gap-2 overflow-x-auto p-1" role="group" aria-label="Saring menurut seri">
        {chip('Semua', null, designs.length)}
        {series.map((s) => chip(s, s, designs.filter((d) => d.series === s).length))}
      </div>
      <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
        {visible.map((d) => <li key={d.slug}><PrintCard design={d} /></li>)}
      </ul>
    </>
  )
}

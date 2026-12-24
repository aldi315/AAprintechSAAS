'use client'
import { useState } from 'react'
import Link from 'next/link'
import { Play } from 'lucide-react'
import type { VideoDesignCard } from '@/application/queries/video-design.queries'
import { clock, videoPrice } from '@/lib/video-design'

export function VideoCard({ design }: { design: VideoDesignCard }) {
  return (
    <Link href={`/undangan-video/${design.slug}`} className="group block rounded-[1.5rem] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B8860B]">
      <span className="relative block aspect-[3/4] overflow-hidden rounded-[1.5rem] bg-[#24170A] shadow-[0_24px_40px_-28px_rgba(58,37,8,0.7)]">
        {/* Video bisa tegak atau mendatar: sampul tampil utuh, sisanya diisi gambar yang sama dibuat buram */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={design.coverImage} alt="" loading="lazy" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-50 blur-xl" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={design.coverImage} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:transition-none" />
        <span className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-[#24170A]/85 py-1.5 pl-1.5 pr-3 text-sm font-medium tabular-nums text-white">
          <span className="grid h-7 w-7 place-items-center rounded-full bg-[#E2B21C] text-[#24170A]"><Play className="h-3.5 w-3.5 translate-x-px fill-current" aria-hidden /></span>
          <span className="sr-only">Durasi </span>{clock(design.duration)}
        </span>
      </span>
      <span className="mt-4 block font-semibold text-[#3A2508]">{design.name}</span>
      <span className="block text-sm text-[#6B5A40]">{design.category}</span>
      <span className="mt-1 block font-semibold text-[#22180A]">{videoPrice(design.price)}</span>
      <span className="mt-3 inline-flex min-h-10 items-center rounded-full bg-[#3A2508] px-4 text-sm font-medium text-white transition-colors group-hover:bg-[#573A12]">Putar video</span>
    </Link>
  )
}

export function VideoCatalog({ designs }: { designs: VideoDesignCard[] }) {
  const categories = [...new Set(designs.map((d) => d.category))].sort((a, b) => a.localeCompare(b, 'id'))
  const [active, setActive] = useState<string | null>(null)
  const visible = active ? designs.filter((d) => d.category === active) : designs

  const chip = (label: string, value: string | null, count: number) => (
    <button
      key={label}
      type="button"
      aria-pressed={active === value}
      onClick={() => setActive(value)}
      className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8860B] ${
        active === value ? 'bg-[#E2B21C] text-[#24170A]' : 'bg-[#3A2508]/[0.07] text-[#4A3A22] hover:bg-[#3A2508]/[0.13]'
      }`}
    >
      {label} <span className="tabular-nums opacity-70">{count}</span>
    </button>
  )

  return (
    <>
      {categories.length > 1 && (
        <div className="mt-10 flex gap-2 overflow-x-auto p-1" role="group" aria-label="Saring menurut kategori">
          {chip('Semua', null, designs.length)}
          {categories.map((c) => chip(c, c, designs.filter((d) => d.category === c).length))}
        </div>
      )}
      <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
        {visible.map((d) => <li key={d.slug}><VideoCard design={d} /></li>)}
      </ul>
    </>
  )
}

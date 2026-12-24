import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, MessageCircle } from 'lucide-react'
import { siteUrl } from '@/lib/site-url'
import { findFilter, STORY_FILTERS } from '@/lib/story-filters'
import { FilterCard } from '@/presentation/components/filter/FilterCard'
import { FilterStudio } from '@/presentation/components/filter/FilterStudio'
import { orderLinks } from '../order-link'

type Params = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const filter = findFilter((await params).slug)
  if (!filter) return { title: 'Filter tidak ditemukan' }
  const title = `Filter ${filter.name} | Filter Selfie AA Printech`
  const url = `${siteUrl()}/filter-selfie/${filter.slug}`
  return { title, description: filter.description, alternates: { canonical: url }, openGraph: { title, description: filter.description, url } }
}

export default async function FilterPage({ params }: Params) {
  const filter = findFilter((await params).slug)
  if (!filter) notFound()
  const orderHref = await orderLinks()
  const href = orderHref(filter)
  const at = STORY_FILTERS.indexOf(filter)
  const others = [...STORY_FILTERS.slice(at + 1), ...STORY_FILTERS.slice(0, at)].slice(0, 4)

  return (
    <>
      <Link href="/filter-selfie" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-[#4A3A22] underline-offset-4 hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Semua filter
      </Link>
      <div className="mb-8 mt-2 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#3A2508] md:text-4xl">{filter.name}</h1>
          <p className="mt-1 text-[#6B5A40]">{filter.description}</p>
        </div>
        {href && (
          <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 self-start whitespace-nowrap rounded-full bg-[#3A2508] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#573A12] sm:self-auto">
            <MessageCircle className="h-4 w-4" aria-hidden /> Order lewat WhatsApp
          </a>
        )}
      </div>

      <FilterStudio key={filter.slug} slug={filter.slug} name={filter.name} />

      <section className="mt-20">
        <h2 className="text-2xl font-bold tracking-tight text-[#3A2508]">Filter lainnya</h2>
        <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
          {others.map((f) => <li key={f.slug}><FilterCard filter={f} orderHref={orderHref(f)} /></li>)}
        </ul>
      </section>
    </>
  )
}

/** Filter milik pemesan: dibuka tamu dari QR di tempat acara. */
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getActiveFilterOrder } from '@/application/queries/filter-order.queries'
import { longDate } from '@/lib/story-filters'
import { FilterStudio } from '@/presentation/components/filter/FilterStudio'
import { bodyFont } from '@/presentation/components/landing/fonts'
import { Logo } from '@/presentation/components/landing/Logo'

export const dynamic = 'force-dynamic'

type Params = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const order = await getActiveFilterOrder((await params).slug)
  if (!order) return { title: 'Filter tidak ditemukan', robots: { index: false } }
  const title = `Filter foto ${order.names}`
  const description = 'Berfoto dengan bingkai pernikahan ini, lalu bagikan ke Instagram Story.'
  // Halaman untuk tamu acara, bukan untuk mesin pencari
  return { title, description, robots: { index: false }, openGraph: { title, description } }
}

export default async function GuestFilterPage({ params }: Params) {
  const order = await getActiveFilterOrder((await params).slug)
  if (!order) notFound()
  return (
    <div className={`${bodyFont.variable} min-h-screen bg-[#FFFBEE] text-[#22180A] font-(family-name:--font-body)`}>
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 md:py-12">
        <div className="mb-6 text-center md:mb-10">
          <h1 className="text-balance text-3xl font-extrabold tracking-tight text-[#3A2508] md:text-4xl">{order.names}</h1>
          <p className="mt-1 text-[#6B5A40]">{longDate(order.eventDate)}</p>
        </div>
        <FilterStudio slug={order.design} name={order.names} order={{ names: order.names, date: longDate(order.eventDate) }} />
      </main>
      <footer className="flex flex-col items-center gap-2 px-4 pb-10 pt-6 text-sm text-[#6B5A40]">
        Filter foto oleh <Logo className="h-6" />
      </footer>
    </div>
  )
}

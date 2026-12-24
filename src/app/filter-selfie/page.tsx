import type { Metadata } from 'next'
import Link from 'next/link'
import { getFeaturePrices } from '@/lib/features'
import { formatPrice } from '@/lib/features.shared'
import { siteUrl } from '@/lib/site-url'
import { STORY_FILTERS } from '@/lib/story-filters'
import { FilterCard } from '@/presentation/components/filter/FilterCard'
import { orderLinks } from './order-link'

// Harga dan kontak dibaca dari database
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Katalog Filter Selfie Pernikahan | AA Printech',
  description: 'Pilih filter foto pernikahan dengan nama dan tanggal Anda. Tamu cukup memindai QR, berfoto, lalu membagikannya ke Instagram Story.',
  alternates: { canonical: `${siteUrl()}/filter-selfie` },
}

// Urutan pemakaian di hari acara
const steps = [
  { title: 'Tamu memindai QR', description: 'Filter terbuka di browser HP, tanpa memasang aplikasi.' },
  { title: 'Berfoto dengan bingkai Anda', description: 'Nama dan tanggal pernikahan sudah ada di foto.' },
  { title: 'Bagikan ke Instagram Story', description: 'Ukurannya pas satu layar Story, tinggal diunggah.' },
]

export default async function FilterCatalogPage() {
  const [orderHref, { selfie: price }] = await Promise.all([orderLinks(), getFeaturePrices()])
  return (
    <>
      <h1 className="max-w-[18ch] text-4xl font-extrabold leading-[1.08] tracking-tight text-[#3A2508] md:text-5xl">Filter Selfie untuk pernikahan</h1>
      <p className="mt-5 max-w-[56ch] text-lg leading-relaxed text-[#4A3A22]">
        Tamu mengabadikan momen di hari bahagia Anda dengan bingkai bertuliskan nama kalian berdua.
      </p>

      <p className="mt-4 max-w-[56ch] leading-relaxed text-[#5A4A33]">
        Bisa ditambahkan ke undangan digital Anda seharga {formatPrice(price)}. <Link href="/#template" className="font-semibold text-[#3A2508] underline underline-offset-4">Lihat template undangan</Link>
      </p>

      <ol className="mt-10 grid gap-6 rounded-[1.75rem] bg-[#FFF3CF] p-6 md:grid-cols-3 md:gap-8 md:p-8">
        {steps.map((step, i) => (
          <li key={step.title} className="flex gap-4">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E2B21C] text-sm font-bold text-[#24170A]">{i + 1}</span>
            <div>
              <h2 className="font-semibold text-[#22180A]">{step.title}</h2>
              <p className="mt-1 leading-relaxed text-[#5A4A33]">{step.description}</p>
            </div>
          </li>
        ))}
      </ol>

      <h2 className="mt-16 text-2xl font-bold tracking-tight text-[#3A2508]">Pilih desainnya</h2>
      <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
        {STORY_FILTERS.map((f) => <li key={f.slug}><FilterCard filter={f} orderHref={orderHref(f)} /></li>)}
      </ul>
    </>
  )
}

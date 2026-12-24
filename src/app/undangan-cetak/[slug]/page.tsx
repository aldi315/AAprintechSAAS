import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, MessageCircle } from 'lucide-react'
import { getPublicPrintDesign, getPublicPrintDesigns } from '@/application/queries/print-design.queries'
import { getContacts } from '@/lib/contacts'
import { waLink } from '@/lib/phone'
import { siteUrl } from '@/lib/site-url'
import { Flipbook } from '@/presentation/components/print/Flipbook'
import { PrintCard } from '@/presentation/components/print/PrintCatalog'

export const dynamic = 'force-dynamic'

type Params = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const design = await getPublicPrintDesign((await params).slug)
  if (!design) return { title: 'Desain tidak ditemukan' }
  const title = `${design.name} | Undangan Cetak AA Printech`
  const description = `Buka desain undangan cetak ${design.name} (${design.series}) sebagai flipbook.`
  const url = `${siteUrl()}/undangan-cetak/${design.slug}`
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, images: [new URL(design.coverImage, siteUrl()).href] },
  }
}

export default async function PrintDesignPage({ params }: Params) {
  const design = await getPublicPrintDesign((await params).slug)
  if (!design) notFound()
  const [all, contacts] = await Promise.all([getPublicPrintDesigns(), getContacts()])
  // Desain setelahnya di seri yang sama, berputar ke awal supaya tidak selalu desain yang itu-itu saja
  const siblings = all.filter((d) => d.series === design.series)
  const at = siblings.findIndex((d) => d.slug === design.slug)
  const others = [...siblings.slice(at + 1), ...siblings.slice(0, at)].slice(0, 4)
  const ask = contacts[0] && `${waLink(contacts[0].number)}?text=${encodeURIComponent(`Halo Admin AA Printech, saya ingin bertanya tentang undangan cetak ${design.name}.\n${siteUrl()}/undangan-cetak/${design.slug}`)}`

  return (
    <>
      <Link href="/undangan-cetak" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-[#4A3A22] underline-offset-4 hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Semua undangan cetak
      </Link>
      <div className="mb-6 mt-2 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#3A2508] md:text-4xl">{design.name}</h1>
          <p className="mt-1 text-[#6B5A40]">{design.series}</p>
        </div>
        {ask && (
          <a href={ask} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-full bg-[#3A2508] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#573A12] sm:self-auto">
            <MessageCircle className="h-4 w-4" aria-hidden /> Tanya lewat WhatsApp
          </a>
        )}
      </div>

      {design.pages.length > 0
        ? <Flipbook key={design.slug} pages={design.pages} fold={design.fold} title={design.name} />
        : <p className="rounded-3xl bg-[#FFF7DB] px-6 py-10 text-[#4A3A22]">Halaman desain ini sedang disiapkan.</p>}
      <p className="mt-3 text-sm text-[#6B5A40]">Geser atau ketuk undangan untuk membaliknya. Nama dan tanggal pada contoh diganti sesuai acara Anda.</p>
      {design.description && <p className="mt-8 max-w-[68ch] whitespace-pre-line leading-relaxed text-[#4A3A22]">{design.description}</p>}

      {others.length > 0 && (
        <section className="mt-20">
          <h2 className="text-2xl font-bold tracking-tight text-[#3A2508]">Desain lain di {design.series}</h2>
          <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {others.map((d) => <li key={d.slug}><PrintCard design={d} /></li>)}
          </ul>
        </section>
      )}
    </>
  )
}

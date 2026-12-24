import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, MessageCircle } from 'lucide-react'
import { getPublicVideoDesign, getPublicVideoDesigns } from '@/application/queries/video-design.queries'
import { siteUrl } from '@/lib/site-url'
import { clock, videoPrice } from '@/lib/video-design'
import { VideoCard } from '@/presentation/components/video/VideoCatalog'
import { askAdmin } from '../whatsapp'

export const dynamic = 'force-dynamic'

type Params = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const design = await getPublicVideoDesign((await params).slug)
  if (!design) return { title: 'Video tidak ditemukan' }
  const title = `${design.name} | Undangan Video AA Printech`
  const description = `Putar contoh undangan video ${design.name}, durasi ${clock(design.duration)}, lalu pesan lewat WhatsApp.`
  const url = `${siteUrl()}/undangan-video/${design.slug}`
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, images: [new URL(design.coverImage, siteUrl()).href] },
  }
}

const stepsFor = (price: number) => ['Tekan tombol pesan, WhatsApp terbuka dengan nama desain ini.', 'Kirim nama, jadwal acara, dan foto kalian.', price > 0 ? 'Admin mengabari cara bayar dan lama pengerjaannya.' : 'Admin mengabari harga, cara bayar, dan lama pengerjaannya.']

export default async function VideoDesignPage({ params }: Params) {
  const design = await getPublicVideoDesign((await params).slug)
  if (!design) notFound()
  const [all, order] = await Promise.all([
    getPublicVideoDesigns(),
    askAdmin(`Halo Admin AA Printech, saya ingin memesan undangan video ${design.name}.\n${siteUrl()}/undangan-video/${design.slug}`),
  ])
  // Yang sekategori didahulukan
  const others = all
    .filter((d) => d.slug !== design.slug)
    .sort((a, b) => Number(b.category === design.category) - Number(a.category === design.category))
    .slice(0, 4)

  return (
    <>
      <Link href="/undangan-video" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-[#4A3A22] underline-offset-4 hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Semua undangan video
      </Link>

      <div className="mt-2 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-12">
        <div className="flex justify-center overflow-hidden rounded-[1.75rem] bg-[#24170A]">
          <video
            src={design.videoUrl}
            poster={design.coverImage}
            controls
            playsInline
            preload="metadata"
            aria-label={`Contoh undangan video ${design.name}`}
            // Tempatnya sudah pas sebelum video terbuka, jadi halaman tidak melompat
            style={{ aspectRatio: `${design.width} / ${design.height}` }}
            className="block max-h-[78svh] max-w-full"
          />
        </div>

        <div className="lg:sticky lg:top-24">
          <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-[#3A2508] md:text-4xl">{design.name}</h1>
          <p className="mt-2 text-[#6B5A40]">{design.category}, durasi {clock(design.duration)}</p>
          <p className="mt-5 text-2xl font-bold text-[#22180A]">{videoPrice(design.price)}</p>
          {order && (
            <a href={order} target="_blank" rel="noopener noreferrer" className="mt-5 flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#3A2508] px-6 font-semibold text-white hover:bg-[#573A12] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B8860B]">
              <MessageCircle className="h-5 w-5" aria-hidden /> Pesan lewat WhatsApp
            </a>
          )}
          {design.description && <p className="mt-7 whitespace-pre-line leading-relaxed text-[#4A3A22]">{design.description}</p>}
          <h2 className="mt-8 font-semibold text-[#22180A]">Cara pesan</h2>
          <ol className="mt-3 space-y-3 text-[#4A3A22]">
            {stepsFor(design.price).map((step, i) => (
              <li key={step} className="flex gap-3 leading-relaxed">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#F9E3A6] text-sm font-semibold text-[#3A2508]">{i + 1}</span>{step}
              </li>
            ))}
          </ol>
        </div>
      </div>

      {others.length > 0 && (
        <section className="mt-20">
          <h2 className="text-2xl font-bold tracking-tight text-[#3A2508]">Video lainnya</h2>
          <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {others.map((d) => <li key={d.slug}><VideoCard design={d} /></li>)}
          </ul>
        </section>
      )}
    </>
  )
}

import type { Metadata } from 'next'
import { MessageCircle } from 'lucide-react'
import { getPublicVideoDesigns } from '@/application/queries/video-design.queries'
import { siteUrl } from '@/lib/site-url'
import { VideoCatalog } from '@/presentation/components/video/VideoCatalog'
import { askAdmin } from './whatsapp'

// Katalog dibaca dari database, jadi halaman ini dirender per request
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Katalog Undangan Video | AA Printech',
  description: 'Putar contoh undangan video AA Printech, pilih desainnya, lalu pesan lewat WhatsApp.',
  alternates: { canonical: `${siteUrl()}/undangan-video` },
}

export default async function VideoCatalogPage() {
  const designs = await getPublicVideoDesigns()
  const ask = designs.length === 0 && await askAdmin('Halo Admin AA Printech, saya ingin bertanya tentang undangan video.')
  return (
    <>
      <h1 className="max-w-[18ch] text-4xl font-extrabold leading-[1.08] tracking-tight text-[#3A2508] md:text-5xl">Katalog undangan video</h1>
      <p className="mt-5 max-w-[56ch] text-lg leading-relaxed text-[#4A3A22]">
        Kabar bahagia dalam video singkat yang mudah dikirim lewat chat. Putar contohnya, lalu pilih yang paling cocok.
      </p>
      {designs.length > 0 ? <VideoCatalog designs={designs} /> : (
        <div className="mt-12 rounded-3xl bg-[#FFF3CF] px-6 py-10 text-[#4A3A22]">
          <p>Contoh undangan video sedang disiapkan.</p>
          {ask && (
            <a href={ask} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#3A2508] px-5 text-sm font-semibold text-white hover:bg-[#573A12]">
              <MessageCircle className="h-4 w-4" aria-hidden /> Tanya lewat WhatsApp
            </a>
          )}
        </div>
      )}
    </>
  )
}

import type { Metadata } from 'next'
import { getPublicPrintDesigns } from '@/application/queries/print-design.queries'
import { siteUrl } from '@/lib/site-url'
import { PrintCatalog } from '@/presentation/components/print/PrintCatalog'

// Katalog dibaca dari database, jadi halaman ini dirender per request
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Katalog Undangan Cetak | AA Printech',
  description: 'Pilih desain undangan cetak AA Printech dan buka setiap desain sebagai flipbook, dari sampul depan sampai belakang.',
  alternates: { canonical: `${siteUrl()}/undangan-cetak` },
}

export default async function PrintCatalogPage() {
  const designs = await getPublicPrintDesigns()
  return (
    <>
      <h1 className="max-w-[18ch] text-4xl font-extrabold leading-[1.08] tracking-tight text-[#3A2508] md:text-5xl">Katalog undangan cetak</h1>
      <p className="mt-5 max-w-[56ch] text-lg leading-relaxed text-[#4A3A22]">
        Buka setiap desain seperti memegang undangannya: balik sampulnya, lihat bagian dalam, lalu perbesar untuk membaca detailnya.
      </p>
      <PrintCatalog designs={designs} />
    </>
  )
}

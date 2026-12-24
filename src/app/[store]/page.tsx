/**
 * Homepage Katalog reseller — domain.com/<slug-reseller>
 * Menampilkan katalog template (harga jual reseller) dengan nama, logo & warna reseller.
 * Tombol Pesan membuka form yang dikirim ke WhatsApp reseller (lihat pesan/page.tsx).
 */
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPublicTemplates } from '@/application/queries/catalog.queries'
import { isStoreLayout, withPrices } from '@/lib/reseller-store'
import { bodyFont } from '@/presentation/components/landing/fonts'
import { StoreCatalog } from './StoreCatalog'
import { getStore } from './get-store'
import { storeSerif } from './fonts'

export const dynamic = 'force-dynamic'

interface PageProps {
  params: Promise<{ store: string }>
  searchParams: Promise<{ desain?: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const store = await getStore((await params).store)
  if (!store) return { title: 'Toko tidak ditemukan', robots: { index: false } }
  const title = `${store.businessName} — Katalog Undangan Digital`
  const description = store.store.tagline || `Pilihan template undangan digital dari ${store.businessName}.`
  return {
    title,
    description,
    openGraph: { title, description, type: 'website', locale: 'id_ID', ...(store.store.logoUrl ? { images: [store.store.logoUrl] } : {}) },
  }
}

export default async function StorePage({ params, searchParams }: PageProps) {
  const store = await getStore((await params).store)
  if (!store) notFound()
  // ?desain=<kunci> untuk mencoba desain lain dari menu Pengaturan sebelum disimpan
  const { desain } = await searchParams
  const previewLayout = isStoreLayout(desain) ? desain : null

  const templates = await getPublicTemplates(store.id)

  return (
    <div className={`${bodyFont.variable} ${storeSerif.variable} font-(family-name:--font-body)`}>
      <StoreCatalog
        businessName={store.businessName}
        tagline={store.store.tagline}
        logoUrl={store.store.logoUrl}
        color={store.store.primaryColor}
        layout={previewLayout ?? store.store.layout}
        orderPath={store.orderPath}
        templates={withPrices(templates, store.store.showPrices)}
      />
    </div>
  )
}

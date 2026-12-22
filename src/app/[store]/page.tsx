/**
 * Homepage Katalog reseller — domain.com/<slug-reseller>
 * Menampilkan katalog template (harga publik AA Printech) dengan nama, logo & warna reseller.
 * Hanya etalase: pendaftaran & pemesanan tidak lewat halaman ini.
 */
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { cache } from 'react'
import { prisma } from '@/lib/prisma'
import { getPublicTemplates } from '@/application/queries/catalog.queries'
import { isLocked } from '@/core/entities/subscription.entity'
import { isReservedSlug, isStoreLayout, storeSettingsOf } from '@/lib/reseller-store'
import { bodyFont } from '@/presentation/components/landing/fonts'
import { StoreCatalog } from './StoreCatalog'
import { storeSerif } from './fonts'

export const dynamic = 'force-dynamic'

interface PageProps {
  params: Promise<{ store: string }>
  searchParams: Promise<{ desain?: string }>
}

const getStore = cache(async (slug: string) => {
  if (!/^[a-z0-9-]{3,}$/.test(slug) || isReservedSlug(slug)) return null
  const reseller = await (prisma as any).reseller.findFirst({
    where: { slug },
    select: { businessName: true, slug: true, settings: true, subscriptionStatus: true },
  })
  // Homepage Katalog reseller nonaktif tidak ditampilkan
  if (!reseller || isLocked(reseller)) return null
  return { ...reseller, store: storeSettingsOf(reseller.settings) }
})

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

  const templates = await getPublicTemplates()

  return (
    <div className={`${bodyFont.variable} ${storeSerif.variable} font-(family-name:--font-body)`}>
      <StoreCatalog
        businessName={store.businessName}
        tagline={store.store.tagline}
        logoUrl={store.store.logoUrl}
        color={store.store.primaryColor}
        layout={previewLayout ?? store.store.layout}
        templates={templates}
      />
    </div>
  )
}

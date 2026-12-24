/**
 * Form pemesanan toko reseller — domain.com/<slug-reseller>/pesan
 * Isian tidak disimpan di situs: langsung menjadi pesan WhatsApp ke reseller.
 */
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { getPublicTemplates } from '@/application/queries/catalog.queries'
import { OrderForm } from '@/app/form/OrderForm'
import { withPrices } from '@/lib/reseller-store'
import { bodyFont } from '@/presentation/components/landing/fonts'
import { getStore } from '../get-store'
import { BrandMark } from '../layouts/shared'

export const dynamic = 'force-dynamic'

interface PageProps {
  params: Promise<{ store: string }>
  searchParams: Promise<{ template?: string | string[] }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const store = await getStore((await params).store)
  if (!store) return { title: 'Toko tidak ditemukan', robots: { index: false } }
  return { title: `Form Pemesanan | ${store.businessName}`, description: `Pesan undangan digital di ${store.businessName}.` }
}

export default async function StoreOrderPage({ params, searchParams }: PageProps) {
  const store = await getStore((await params).store)
  if (!store) notFound()
  // Tanpa nomor WhatsApp pesanan tidak bisa sampai ke siapa pun
  if (!store.orderPath) redirect(`/${store.slug}`)
  const [{ template }, templates] = await Promise.all([searchParams, getPublicTemplates(store.id)])
  const { logoUrl, primaryColor, showPrices } = store.store

  return (
    <div className={`${bodyFont.variable} min-h-screen bg-[#FAF8F4] text-[#22180A] font-(family-name:--font-body)`}>
      <header className="border-b border-[#3A2508]/10 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href={`/${store.slug}`} className="flex min-w-0 items-center gap-3">
            <BrandMark logoUrl={logoUrl} businessName={store.businessName} color={primaryColor} />
            <span className="truncate font-bold tracking-tight">{store.businessName}</span>
          </Link>
          <Link href={`/${store.slug}`} className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold hover:underline">
            <ArrowLeft className="size-4" /> Katalog
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6">
        <h1 className="text-3xl font-extrabold tracking-tight text-[#3A2508] sm:text-4xl">Form pemesanan undangan</h1>
        <p className="mt-3 max-w-[60ch] leading-relaxed text-[#5A4A33]">
          Isi data acara Anda, lalu kirim ke WhatsApp {store.businessName}. Tidak perlu daftar akun.
        </p>
        <OrderForm
          templates={withPrices(templates, showPrices).map((t) => ({ id: t.id, name: t.name, category: { name: t.category }, price: t.price, previewImage: t.previewImage }))}
          initialTemplateId={typeof template === 'string' ? template : ''}
          contacts={[{ name: store.businessName, number: store.whatsapp }]}
          store={{ path: `/${store.slug}`, color: primaryColor }}
        />
      </main>
    </div>
  )
}

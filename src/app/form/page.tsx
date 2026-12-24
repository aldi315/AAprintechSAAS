/** Form pemesanan undangan (publik, tanpa login): dibuatkan admin dari isian ini. */
import type { Metadata } from 'next'
import { getTemplateOptions } from '@/application/queries/wedding.queries'
import { Footer } from '@/presentation/components/landing/Footer'
import { Header } from '@/presentation/components/landing/Header'
import { bodyFont } from '@/presentation/components/landing/fonts'
import { getContacts } from '@/lib/contacts'
import { OrderForm } from './OrderForm'

// Template dan nomor WhatsApp dibaca dari database
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Form Pemesanan Undangan Digital | AA Printech',
  description: 'Isi data undangan Anda, lalu tim AA Printech yang membuatkannya. Tanpa perlu daftar akun.',
}

export default async function OrderPage({ searchParams }: { searchParams: Promise<{ template?: string | string[] }> }) {
  const [{ template }, templates, contacts] = await Promise.all([searchParams, getTemplateOptions(), getContacts()])
  return (
    <div className={`${bodyFont.variable} min-h-screen bg-[#FFFBEE] text-[#22180A] font-(family-name:--font-body) selection:bg-[#E2B21C]/30`}>
      <Header />
      <main className="mx-auto max-w-7xl px-4 pb-20 pt-24 sm:px-6 lg:pt-28">
        <h1 className="text-3xl font-extrabold tracking-tight text-[#3A2508] sm:text-4xl">Form pemesanan undangan</h1>
        <p className="mt-3 max-w-[60ch] leading-relaxed text-[#5A4A33]">
          Isi data acara Anda di bawah ini, lalu tim kami yang membuatkan undangannya. Tidak perlu daftar akun.
        </p>
        <OrderForm
          templates={templates.map((t) => ({ id: t.id, name: t.name, category: t.category ? { name: t.category.name } : null, price: t.price, previewImage: t.previewImage }))}
          initialTemplateId={typeof template === 'string' ? template : ''}
          contacts={contacts}
        />
      </main>
      <Footer />
    </div>
  )
}

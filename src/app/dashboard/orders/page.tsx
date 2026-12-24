/** Pesanan dari form toko reseller (domain.com/<slug-reseller>/form) */
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ExternalLink } from 'lucide-react'
import { getStore } from '@/app/[store]/get-store'
import { getCustomersByTenant } from '@/application/queries/customer.queries'
import { Button } from '@/components/ui/button'
import { prisma } from '@/lib/prisma'
import { requireTenantManager } from '@/lib/reseller-guard'
import { OrdersView, type OrderSearchParams } from '@/presentation/backoffice/orders/OrdersView'
import { createFromStoreOrderAction, deleteStoreOrderAction } from './_actions/order.actions'
import { CopyFormLink } from './CopyFormLink'

export const metadata = { title: 'Pesanan | AA Printech' }

export default async function StoreOrdersPage({ searchParams }: { searchParams: OrderSearchParams }) {
  const ctx = await requireTenantManager()
  // Pesanan AA Printech dikelola di halaman admin
  if (ctx.isSuperAdmin) redirect('/admin/orders')
  const [reseller, customers] = await Promise.all([
    prisma.reseller.findFirst({ where: { id: ctx.resellerId }, select: { slug: true } }),
    getCustomersByTenant(ctx.resellerId),
  ])
  const formPath = reseller ? (await getStore(reseller.slug))?.orderPath ?? '' : ''

  return (
    <OrdersView
      owner={ctx.resellerId}
      path="/dashboard/orders"
      searchParams={searchParams}
      create={createFromStoreOrderAction}
      remove={deleteStoreOrderAction}
      customers={customers.map((c) => ({ id: c.id, name: c.name, email: c.email, phone: c.phone }))}
      action={formPath && (
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" render={<a href={formPath} target="_blank" rel="noopener noreferrer" />} nativeButton={false}><ExternalLink /> Buka form</Button>
          <CopyFormLink path={formPath} />
        </div>
      )}
      notice={!formPath && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Form pemesanan toko Anda belum aktif. Isi nomor WhatsApp di{' '}
          <Link href="/dashboard/settings" className="font-semibold underline underline-offset-2">Pengaturan</Link>, lalu pelanggan bisa memesan dari toko Anda.
        </p>
      )}
    />
  )
}

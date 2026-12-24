import Link from 'next/link'
import { ExternalLink } from 'lucide-react'
import { getTemplateOptions } from '@/application/queries/wedding.queries'
import { getOrders, ORDER_FILTERS } from '@/application/queries/order.queries'
import { Button } from '@/components/ui/button'
import { requireSuperAdmin } from '@/lib/session'
import { SearchForm } from '@/presentation/dashboard/components/ui/SearchForm'
import { OrdersTable } from './_components/OrdersTable'

const PATH = '/admin/orders'

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<{ status?: string; search?: string; page?: string }> }) {
  await requireSuperAdmin()
  const sp = await searchParams
  const status = ORDER_FILTERS.find((f) => f.key === sp.status)?.key ?? 'baru'
  const search = typeof sp.search === 'string' ? sp.search.trim().slice(0, 100) : ''
  const page = Math.max(1, Math.trunc(Number(sp.page)) || 1)
  const [{ items, total, totalPages, newCount }, templates] = await Promise.all([getOrders(status, search, page), getTemplateOptions()])
  const href = (params: { status?: string; page?: number }) =>
    `${PATH}?${new URLSearchParams({ status, ...(search ? { search } : {}), ...(params.status ? { status: params.status } : {}), ...(params.page ? { page: String(params.page) } : {}) })}`

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Pesanan</h1>
          <p className="mt-1 text-sm text-muted-foreground">Isian dari form pemesanan. {newCount} pesanan belum dibuatkan undangan.</p>
        </div>
        <Button variant="outline" render={<a href="/form" target="_blank" rel="noopener noreferrer" />} nativeButton={false}><ExternalLink /> Buka form</Button>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex w-fit gap-1 rounded-lg bg-muted p-1">
          {ORDER_FILTERS.map((f) => (
            <Link key={f.key} href={href({ status: f.key })} aria-current={f.key === status ? 'page' : undefined}
              className={`rounded-md px-4 py-1.5 text-xs font-medium transition-colors ${f.key === status ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}>
              {f.label}
            </Link>
          ))}
        </div>
        <SearchForm action={PATH} value={search} placeholder="Cari nama atau nomor WhatsApp" keep={{ status }} />
      </div>

      <OrdersTable
        orders={items}
        emptyText={search ? 'Tidak ada pesanan yang cocok dengan pencarian ini.' : status === 'baru' ? 'Belum ada pesanan baru. Bagikan tautan form ke calon pelanggan.' : 'Belum ada pesanan.'}
        templates={templates.map((t) => ({ id: t.id, name: t.name, price: t.price }))}
      />

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground">Halaman {page} dari {totalPages} ({total} pesanan)</p>
          <div className="flex gap-2">
            {page > 1 && <Link href={href({ page: page - 1 })} className="rounded-lg border px-3 py-1.5 text-sm hover:bg-muted">Sebelumnya</Link>}
            {page < totalPages && <Link href={href({ page: page + 1 })} className="rounded-lg border px-3 py-1.5 text-sm hover:bg-muted">Berikutnya</Link>}
          </div>
        </div>
      )}
    </div>
  )
}

/** Halaman Pesanan: dipakai admin (form AA Printech) dan reseller (form tokonya). */
import Link from 'next/link'
import { getOrders, ORDER_FILTERS } from '@/application/queries/order.queries'
import { getTemplateOptions } from '@/application/queries/wedding.queries'
import { SearchForm } from '@/presentation/dashboard/components/ui/SearchForm'
import { OrdersTable, type OrdersTableProps } from './OrdersTable'

export type OrderSearchParams = Promise<{ status?: string; search?: string; page?: string }>

export async function OrdersView({ owner, path, searchParams, action, notice, ...table }: {
  /** id reseller, atau null untuk form AA Printech */
  owner: string | null
  path: string
  searchParams: OrderSearchParams
  /** Tombol di kanan judul */
  action?: React.ReactNode
  notice?: React.ReactNode
} & Pick<OrdersTableProps, 'customers' | 'create' | 'remove'>) {
  const sp = await searchParams
  const status = ORDER_FILTERS.find((f) => f.key === sp.status)?.key ?? 'baru'
  const search = typeof sp.search === 'string' ? sp.search.trim().slice(0, 100) : ''
  const page = Math.max(1, Math.trunc(Number(sp.page)) || 1)
  const [{ items, total, totalPages, newCount }, templates] = await Promise.all([
    getOrders(owner, status, search, page),
    // Reseller membuat untuk pelanggannya, jadi harganya harga jual
    owner ? getTemplateOptions(owner, { role: 'MEMBER' }) : getTemplateOptions(),
  ])
  const href = (params: { status?: string; page?: number }) =>
    `${path}?${new URLSearchParams({ status, ...(search ? { search } : {}), ...(params.status ? { status: params.status } : {}), ...(params.page ? { page: String(params.page) } : {}) })}`

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Pesanan</h1>
          <p className="mt-1 text-sm text-muted-foreground">Isian dari form pemesanan. {newCount} pesanan belum dibuatkan undangan.</p>
        </div>
        {action}
      </div>
      {notice}

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex w-fit gap-1 rounded-lg bg-muted p-1">
          {ORDER_FILTERS.map((f) => (
            <Link key={f.key} href={href({ status: f.key })} aria-current={f.key === status ? 'page' : undefined}
              className={`rounded-md px-4 py-1.5 text-xs font-medium transition-colors ${f.key === status ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}>
              {f.label}
            </Link>
          ))}
        </div>
        <SearchForm action={path} value={search} placeholder="Cari nama atau nomor WhatsApp" keep={{ status }} />
      </div>

      <OrdersTable
        {...table}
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

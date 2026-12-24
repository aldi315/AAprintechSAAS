import { requireTenantManager } from '@/lib/reseller-guard'
import { getCustomersByTenant } from '@/application/queries/customer.queries'
import { PageHeader, Panel, EmptyRow } from '@/presentation/backoffice/ui'
import { AddCustomerForm } from './AddCustomerForm'
import { formatWhatsapp, waLink } from '@/lib/phone'
import { prisma } from '@/lib/prisma'

export const metadata = {
  title: 'Pelanggan | AA Printech',
}

const formatDate = (d: string) =>
  new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' }).format(new Date(d))

export default async function CustomersPage({ searchParams }: { searchParams: Promise<{ pesanan?: string | string[] }> }) {
  const ctx = await requireTenantManager()
  const { pesanan } = await searchParams
  const [customers, order] = await Promise.all([
    getCustomersByTenant(ctx.resellerId),
    typeof pesanan === 'string'
      ? prisma.invitationOrder.findFirst({ where: { id: pesanan, resellerId: ctx.resellerId }, select: { customerName: true, whatsapp: true } })
      : null,
  ])

  return (
    <>
      <PageHeader
        title="Pelanggan"
        description="Akun pelanggan Anda. Pelanggan bisa login untuk mengedit undangannya dan melihat RSVP."
      />

      <div className="grid gap-6 lg:grid-cols-[1.7fr_1fr]">
        <Panel title={`Daftar pelanggan (${customers.length})`}>
          {customers.length === 0 ? (
            <EmptyRow>Belum ada pelanggan. Tambahkan pelanggan pertama Anda lewat form di samping.</EmptyRow>
          ) : (
            <ul className="divide-y divide-border">
              {customers.map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">{c.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{c.email}</p>
                    {c.phone && (
                      <a
                        href={waLink(c.phone)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-0.5 inline-block text-xs font-medium text-emerald-700 hover:underline dark:text-emerald-400"
                      >
                        WA {formatWhatsapp(c.phone)}
                      </a>
                    )}
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm tabular-nums text-foreground">{c.weddingsCount} undangan</p>
                    <p className="text-xs text-muted-foreground">Sejak {formatDate(c.createdAt)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Tambah pelanggan">
          <AddCustomerForm order={order ? { name: order.customerName, phone: order.whatsapp } : undefined} />
        </Panel>
      </div>
    </>
  )
}

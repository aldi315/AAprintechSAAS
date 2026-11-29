import { Building2, Heart, Users, Wallet } from 'lucide-react'
import { prisma } from '@/lib/prisma'
import { getAdminSystemStats, getAllResellers } from '@/application/queries/admin.queries'
import { getAccessState } from '@/core/entities/subscription.entity'
import { PageHeader, StatTile, Panel, QuickActions, EmptyRow } from '@/presentation/backoffice/ui'

const formatDate = (d: Date | string) =>
  new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' }).format(new Date(d))

export default async function AdminHomePage() {
  const [stats, allTenants, customerCount, unpaidCount, recentCustomers] = await Promise.all([
    getAdminSystemStats(),
    getAllResellers(),
    (prisma as any).user.count({ where: { role: 'MEMBER', deletedAt: null } }),
    (prisma as any).wedding.count({ where: { price: { gt: 0 }, paidAt: null } }),
    (prisma as any).user.findMany({
      where: { role: 'MEMBER', deletedAt: null },
      orderBy: { createdAt: 'desc' },
      take: 6,
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        tenant: { select: { businessName: true, owner: { select: { role: true } } } },
      },
    }),
  ])

  const resellers = allTenants.filter((t: any) => t.owner?.role === 'RESELLER')
  const resellerTrialEnded = resellers.filter((t: any) => getAccessState(t) === 'TRIAL_ENDED').length

  const revenue = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(stats.totalRevenue)

  return (
    <>
      <PageHeader title="Dashboard" description="Ringkasan reseller, pelanggan, undangan, dan pendapatan AA Printech." />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Reseller" value={resellers.length} icon={Building2} note={resellerTrialEnded ? `${resellerTrialEnded} trial berakhir` : undefined} />
        <StatTile label="Pelanggan" value={customerCount} icon={Users} />
        <StatTile label="Undangan" value={stats.weddingCount} icon={Heart} note={unpaidCount ? `${unpaidCount} menunggu pembayaran` : undefined} />
        <StatTile label="Pendapatan" value={revenue} icon={Wallet} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.7fr_1fr]">
        <Panel title="Pelanggan terbaru" href="/admin/users">
          {recentCustomers.length === 0 ? (
            <EmptyRow>Belum ada pelanggan yang mendaftar.</EmptyRow>
          ) : (
            <ul className="divide-y divide-border">
              {recentCustomers.map((c: any) => (
                <li key={c.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">{c.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{c.email}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-xs font-medium text-foreground">
                      {c.tenant?.owner?.role === 'SUPER_ADMIN' ? 'AA Printech' : `Reseller: ${c.tenant?.businessName ?? '-'}`}
                    </p>
                    <p className="text-xs text-muted-foreground">{formatDate(c.createdAt)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <QuickActions
          actions={[
            { href: '/admin/users', label: 'Tambah reseller atau pelanggan' },
            { href: '/admin/invitations', label: 'Konfirmasi pembayaran undangan' },
            { href: '/admin/templates', label: 'Atur template dan harga' },
            { href: '/admin/templates/categories', label: 'Kelola kategori template' },
          ]}
        />
      </div>
    </>
  )
}

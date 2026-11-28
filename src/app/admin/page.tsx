import { Building2, Heart, ClipboardCheck, Wallet } from 'lucide-react'
import { getAdminSystemStats, getAllResellers } from '@/application/queries/admin.queries'
import { getAccessState, type AccessState } from '@/core/entities/subscription.entity'
import { PageHeader, StatTile, Panel, QuickActions, EmptyRow } from '@/presentation/backoffice/ui'

const STATE_LABEL: Partial<Record<AccessState, { label: string; className: string }>> = {
  TRIAL: { label: 'Trial', className: 'bg-amber-100 text-amber-900 dark:bg-amber-500/15 dark:text-amber-300' },
  TRIAL_ENDED: { label: 'Trial berakhir', className: 'bg-red-100 text-red-800 dark:bg-red-500/15 dark:text-red-300' },
  ACTIVE: { label: 'Aktif', className: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300' },
}

const formatDate = (d: Date | string) =>
  new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' }).format(new Date(d))

export default async function AdminHomePage() {
  const [stats, allTenants] = await Promise.all([getAdminSystemStats(), getAllResellers()])

  // Akun house milik Super Admin tidak dihitung sebagai pelanggan
  const tenants = allTenants
    .filter((t: any) => t.owner?.role !== 'SUPER_ADMIN')
    .map((t: any) => ({ ...t, state: getAccessState(t) }))
  const inTrial = tenants.filter((t: any) => t.state === 'TRIAL').length
  const trialEnded = tenants.filter((t: any) => t.state === 'TRIAL_ENDED').length

  const revenue = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(stats.totalRevenue)

  return (
    <>
      <PageHeader title="Dashboard" description="Ringkasan pelanggan, undangan, dan pendapatan AA Printech." />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Pelanggan" value={tenants.length} icon={Building2} note={`${inTrial} trial berjalan, ${trialEnded} berakhir`} />
        <StatTile label="Undangan" value={stats.weddingCount} icon={Heart} />
        <StatTile label="RSVP masuk" value={stats.rsvpCount} icon={ClipboardCheck} />
        <StatTile label="Pendapatan" value={revenue} icon={Wallet} note={`${stats.activeSubscriptions} langganan dibayar`} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.7fr_1fr]">
        <Panel title="Pendaftaran terbaru" href="/admin/resellers">
          {tenants.length === 0 ? (
            <EmptyRow>Belum ada pelanggan yang mendaftar.</EmptyRow>
          ) : (
            <ul className="divide-y divide-border">
              {tenants.slice(0, 6).map((t: any) => {
                const badge = STATE_LABEL[t.state as AccessState]
                return (
                  <li key={t.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm">
                        <span className="font-semibold text-foreground">{t.businessName}</span>
                        <span className="text-muted-foreground"> ({t.owner?.name})</span>
                      </p>
                      <p className="truncate text-xs text-muted-foreground">{t.owner?.email}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      {badge && <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${badge.className}`}>{badge.label}</span>}
                      <span className="hidden text-xs text-muted-foreground sm:inline">{formatDate(t.createdAt)}</span>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </Panel>

        <QuickActions
          actions={[
            { href: '/admin/users', label: 'Tambah pengguna' },
            { href: '/admin/templates', label: 'Tambah template' },
            { href: '/admin/templates/categories', label: 'Kelola kategori template' },
            { href: '/admin/resellers?status=ended', label: 'Tinjau trial yang berakhir' },
          ]}
        />
      </div>
    </>
  )
}

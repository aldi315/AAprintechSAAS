import Link from 'next/link'
import { BadgeCheck, Building2, Heart, Palette, Users, Wallet } from 'lucide-react'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/infrastructure/auth/authOptions'
import { prisma } from '@/lib/prisma'
import { getAdminSystemStats, getAllResellers } from '@/application/queries/admin.queries'
import { getAdminOverview, type RecentUser } from '@/application/queries/admin-overview.queries'
import { getAccessState } from '@/core/entities/subscription.entity'
import { PageHeader, StatTile, Panel, EmptyRow } from '@/presentation/backoffice/ui'
import { ActivityChart } from '@/presentation/admin/components/overview/ActivityChart'
import { DonutCard } from '@/presentation/admin/components/overview/DonutCard'
import { WeekSchedule } from '@/presentation/admin/components/overview/WeekSchedule'

const ROLE_LABEL: Record<string, string> = { RESELLER: 'Reseller', MEMBER: 'Pelanggan' }

/** "3 jam lalu" dalam Bahasa Indonesia */
function timeAgo(iso: string) {
  const sec = Math.round((new Date(iso).getTime() - Date.now()) / 1000)
  const rtf = new Intl.RelativeTimeFormat('id-ID', { numeric: 'auto' })
  const steps: [Intl.RelativeTimeFormatUnit, number][] = [['year', 31_536_000], ['month', 2_592_000], ['day', 86_400], ['hour', 3_600], ['minute', 60]]
  for (const [unit, s] of steps) if (Math.abs(sec) >= s) return rtf.format(Math.round(sec / s), unit)
  return 'baru saja'
}

function RecentUsers({ users }: { users: RecentUser[] }) {
  return (
    <Panel title="Pengguna terbaru" delay={220}>
      {users.length === 0 ? (
        <EmptyRow>Belum ada reseller atau pelanggan.</EmptyRow>
      ) : (
        <div className="px-5 pb-5">
          <ul className="space-y-1">
            {users.map((u) => (
              <li key={u.id} className="flex items-center gap-3 rounded-xl px-1 py-2">
                <span
                  className={
                    u.role === 'RESELLER'
                      ? 'flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-sm font-bold text-accent-foreground'
                      : 'flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-sm font-bold text-muted-foreground'
                  }
                  aria-hidden
                >
                  {u.name.trim().charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-foreground">{u.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {ROLE_LABEL[u.role] ?? u.role} · bergabung {timeAgo(u.createdAt)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <Link
            href="/admin/users"
            className="mt-3 flex h-10 items-center justify-center rounded-xl bg-accent text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent/70"
          >
            Lihat semua pengguna
          </Link>
        </div>
      )}
    </Panel>
  )
}

export default async function AdminHomePage() {
  const [session, stats, allTenants, customerCount, overview] = await Promise.all([
    getServerSession(authOptions),
    getAdminSystemStats(),
    getAllResellers(),
    (prisma as any).user.count({ where: { role: 'MEMBER', deletedAt: null } }),
    getAdminOverview(30),
  ])

  const resellers = allTenants.filter((t: any) => t.owner?.role === 'RESELLER')
  const resellerTrialEnded = resellers.filter((t: any) => getAccessState(t) === 'TRIAL_ENDED').length
  const revenue = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(stats.totalRevenue)
  const { weddingStatus: ws, payment: pay } = overview
  const weddingTotal = ws.published + ws.draft + ws.archived
  const paidBase = pay.paid + pay.unpaid

  return (
    <>
      <PageHeader
        title="Ringkasan"
        description={`Selamat datang kembali, ${session?.user?.name ?? 'Administrator'}.`}
        action={
          <>
            <Link
              href="/admin/templates"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-card px-4 text-sm font-semibold text-foreground ring-1 ring-border transition-colors hover:bg-muted"
            >
              <Palette className="size-4" />
              Atur template
            </Link>
            <Link
              href="/admin/invitations"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm shadow-primary/25 transition-[filter] hover:brightness-105"
            >
              <BadgeCheck className="size-4" />
              Konfirmasi pembayaran
            </Link>
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        {/* Kolom utama */}
        <div className="flex min-w-0 flex-col gap-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
            <StatTile label="Reseller" value={resellers.length} icon={Building2} note={resellerTrialEnded ? `${resellerTrialEnded} trial berakhir` : undefined} delay={0} />
            <StatTile label="Pelanggan" value={customerCount} icon={Users} tone="green" delay={40} />
            <StatTile label="Undangan" value={stats.weddingCount} icon={Heart} tone="orange" note={pay.unpaid ? `${pay.unpaid} menunggu pembayaran` : undefined} delay={80} />
            <StatTile label="Pendapatan" value={revenue} icon={Wallet} tone="blue" delay={120} />
          </div>

          <ActivityChart data={overview.activity} />

          <div className="grid gap-6 lg:grid-cols-2">
            <DonutCard
              title="Status undangan"
              description="Semua undangan yang aktif di platform"
              href="/admin/invitations"
              centerValue={weddingTotal ? `${Math.round((ws.published / weddingTotal) * 100)}%` : '0%'}
              centerLabel="terbit"
              delay={180}
              slices={[
                { label: 'Terbit', value: ws.published, color: 'var(--bo-series-1)' },
                { label: 'Draf', value: ws.draft, color: 'var(--bo-series-2)' },
                { label: 'Arsip', value: ws.archived, color: 'var(--bo-series-3)' },
              ]}
            />
            <DonutCard
              title="Pembayaran undangan"
              description="Undangan berbayar dan gratis"
              href="/admin/invitations"
              centerValue={paidBase ? `${Math.round((pay.paid / paidBase) * 100)}%` : '–'}
              centerLabel="lunas"
              delay={220}
              slices={[
                { label: 'Lunas', value: pay.paid, color: 'var(--bo-series-1)' },
                { label: 'Menunggu', value: pay.unpaid, color: 'var(--bo-series-2)' },
                { label: 'Gratis', value: pay.free, color: 'var(--bo-series-3)' },
              ]}
            />
          </div>
        </div>

        {/* Kolom kanan */}
        <aside className="flex min-w-0 flex-col gap-6">
          <WeekSchedule days={overview.week.days} today={overview.week.today} events={overview.week.events} />
          <RecentUsers users={overview.recentUsers} />
        </aside>
      </div>
    </>
  )
}

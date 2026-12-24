import Link from 'next/link'
import { Check, Heart, Users, ClipboardCheck, PartyPopper } from 'lucide-react'
import { requireReseller, weddingScope } from '@/lib/reseller-guard'
import { prisma } from '@/lib/prisma'
import { getDashboardStats, getRecentRsvps } from '@/application/queries/dashboard.queries'
import { StatusBadge } from '@/presentation/dashboard/components/ui/Badge'
import { PageHeader, StatTile, Panel, QuickActions, EmptyRow } from '@/presentation/backoffice/ui'

export default async function DashboardHomePage() {
  const ctx = await requireReseller()
  const isCustomer = ctx.role === 'MEMBER'
  const [stats, recentRsvps, tenant, customerCount] = await Promise.all([
    getDashboardStats(weddingScope(ctx)),
    getRecentRsvps(weddingScope(ctx), 6),
    prisma.reseller.findFirst({
      where: { id: ctx.resellerId },
      select: { businessName: true },
    }),
    isCustomer
      ? Promise.resolve(0)
      : prisma.user.count({ where: { tenantId: ctx.resellerId, role: 'MEMBER', deletedAt: null } }),
  ])

  // Langkah awal — urutan memang berurutan, jadi pakai nomor
  const steps = [
    // Pelanggan tidak mengelola domain; reseller mulai dari menambah pelanggan
    ...(isCustomer
      ? []
      : [{ done: customerCount > 0, title: 'Tambah pelanggan', description: 'Buat akun untuk pelanggan yang akan Anda buatkan undangan.', href: '/dashboard/customers' }]),
    { done: stats.totalWeddings > 0, title: 'Buat undangan pertama', description: 'Pilih template lalu isi data mempelai dan acara.', href: '/dashboard/weddings/new' },
    { done: stats.totalGuests > 0, title: 'Tambahkan tamu', description: 'Setiap tamu mendapat tautan dengan namanya sendiri.', href: '/dashboard/guests/new' },
    { done: stats.publishedWeddings > 0, title: 'Terbitkan undangan', description: 'Undangan bisa dibuka tamu setelah diterbitkan.', href: '/dashboard/weddings' },
  ]
  const doneCount = steps.filter((s) => s.done).length
  const nextStep = steps.findIndex((s) => !s.done)

  return (
    <>
      <PageHeader
        title="Ringkasan"
        description={isCustomer ? 'Ringkasan undangan dan jawaban tamu Anda.' : `Ringkasan undangan dan jawaban tamu ${tenant?.businessName ?? 'Anda'}.`}
        action={
          <Link
            href="/dashboard/weddings/new"
            className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:brightness-105"
          >
            Buat undangan
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Undangan" value={stats.totalWeddings} icon={Heart} note={`${stats.publishedWeddings} sudah terbit`} />
        <StatTile label="Tamu" value={stats.totalGuests} icon={Users} />
        <StatTile label="RSVP masuk" value={stats.totalRsvp} icon={ClipboardCheck} />
        <StatTile label="Akan hadir" value={`${stats.attendancePercentage}%`} icon={PartyPopper} note={`${stats.attendingCount} orang`} />
      </div>

      {nextStep !== -1 && (
        <section className="rounded-xl border border-border bg-card p-5 sm:p-6">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-semibold text-foreground">Mulai di sini</h2>
            <p className="text-sm tabular-nums text-muted-foreground">{doneCount} dari {steps.length} selesai</p>
          </div>
          <ol className="mt-5 grid gap-3 md:grid-cols-2">
            {steps.map((step, idx) => (
              <li key={step.title}>
                <Link
                  href={step.href}
                  className={`flex h-full gap-3 rounded-lg border p-4 transition-colors ${
                    idx === nextStep ? 'border-primary bg-accent hover:bg-accent/70' : 'border-border hover:bg-muted/60'
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                      step.done ? 'bg-emerald-600 text-white' : idx === nextStep ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {step.done ? <Check className="h-3.5 w-3.5" aria-label="Selesai" /> : idx + 1}
                  </span>
                  <span>
                    <span className={`block text-sm font-semibold ${step.done ? 'text-muted-foreground line-through' : 'text-foreground'}`}>
                      {step.title}
                    </span>
                    <span className="mt-0.5 block text-sm text-muted-foreground">{step.description}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.7fr_1fr]">
        <Panel title="RSVP terbaru" href="/dashboard/rsvp">
          {recentRsvps.length === 0 ? (
            <EmptyRow>Belum ada RSVP. Jawaban tamu akan muncul di sini setelah undangan dibagikan.</EmptyRow>
          ) : (
            <ul className="divide-y divide-border">
              {recentRsvps.map((rsvp) => (
                <li key={rsvp.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">{rsvp.guestName}</p>
                    <p className="truncate text-xs text-muted-foreground">{rsvp.weddingTitle}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <StatusBadge status={rsvp.attendance} />
                    <span className="text-xs text-muted-foreground">
                      {new Date(rsvp.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' })}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <QuickActions
          actions={[
            { href: '/dashboard/weddings/new', label: 'Buat undangan' },
            { href: '/dashboard/guests/new', label: 'Tambah tamu' },
            { href: '/dashboard/media', label: 'Unggah foto' },
            isCustomer
              ? { href: '/dashboard/templates', label: 'Lihat template' }
              : { href: '/dashboard/customers', label: 'Tambah pelanggan' },
          ]}
        />
      </div>
    </>
  )
}

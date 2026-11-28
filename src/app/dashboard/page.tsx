import Link from 'next/link'
import { Check } from 'lucide-react'
import { requireReseller } from '@/lib/reseller-guard'
import { prisma } from '@/lib/prisma'
import { getDashboardStats, getRecentRsvps } from '@/application/queries/dashboard.queries'
import { StatusBadge } from '@/presentation/dashboard/components/ui/Badge'

export default async function DashboardHomePage() {
  const ctx = await requireReseller()
  const [stats, recentRsvps, tenant] = await Promise.all([
    getDashboardStats(ctx.resellerId),
    getRecentRsvps(ctx.resellerId, 5),
    (prisma as any).reseller.findFirst({
      where: { id: ctx.resellerId },
      select: { businessName: true, customDomain: true },
    }),
  ])

  // Langkah awal — urutan memang berurutan, jadi pakai nomor
  const steps = [
    { done: !!tenant?.customDomain, title: 'Atur domain', description: 'Hubungkan domain sendiri atau pakai subdomain bawaan.', href: '/dashboard/domain' },
    { done: stats.totalWeddings > 0, title: 'Buat undangan pertama', description: 'Pilih template lalu isi data mempelai dan acara.', href: '/dashboard/weddings/new' },
    { done: stats.totalGuests > 0, title: 'Tambahkan tamu', description: 'Setiap tamu mendapat tautan dengan namanya sendiri.', href: '/dashboard/guests/new' },
    { done: stats.publishedWeddings > 0, title: 'Terbitkan undangan', description: 'Undangan bisa dibuka tamu setelah diterbitkan.', href: '/dashboard/weddings' },
  ]
  const doneCount = steps.filter((s) => s.done).length
  const nextStep = steps.findIndex((s) => !s.done)

  const statItems = [
    { label: 'Undangan', value: stats.totalWeddings, note: `${stats.publishedWeddings} terbit` },
    { label: 'Tamu', value: stats.totalGuests },
    { label: 'RSVP masuk', value: stats.totalRsvp },
    { label: 'Akan hadir', value: `${stats.attendancePercentage}%`, note: `${stats.attendingCount} orang` },
  ]

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">{tenant?.businessName ?? 'Ringkasan'}</h1>
          <p className="mt-1 text-sm text-muted-foreground">Ringkasan undangan dan jawaban tamu Anda.</p>
        </div>
        <Link
          href="/dashboard/weddings/new"
          className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:brightness-105"
        >
          Buat undangan
        </Link>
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
                    idx === nextStep ? 'border-primary bg-primary/5 hover:bg-primary/10' : 'border-border hover:bg-muted/50'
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

      <dl className="grid grid-cols-2 overflow-hidden rounded-xl border border-border bg-card lg:grid-cols-4">
        {statItems.map((s, idx) => (
          <div
            key={s.label}
            className={`p-5 ${idx % 2 === 1 ? 'border-l border-border' : ''} ${idx >= 2 ? 'border-t border-border lg:border-t-0' : ''} ${idx === 2 ? 'lg:border-l' : ''}`}
          >
            <dt className="text-sm text-muted-foreground">{s.label}</dt>
            <dd className="mt-1 text-3xl font-bold tabular-nums tracking-tight text-foreground">{s.value}</dd>
            {s.note && <dd className="mt-0.5 text-xs text-muted-foreground">{s.note}</dd>}
          </div>
        ))}
      </dl>

      <section className="rounded-xl border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="font-semibold text-foreground">RSVP terbaru</h2>
          <Link href="/dashboard/rsvp" className="text-sm font-medium text-foreground underline decoration-primary decoration-2 underline-offset-4">
            Lihat semua
          </Link>
        </div>
        {recentRsvps.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-muted-foreground">
            Belum ada RSVP. Jawaban tamu akan muncul di sini setelah undangan dibagikan.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {recentRsvps.map((rsvp) => (
              <li key={rsvp.id} className="flex items-center justify-between gap-4 px-5 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">{rsvp.guestName}</p>
                  <p className="truncate text-xs text-muted-foreground">{rsvp.weddingTitle}</p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <StatusBadge status={rsvp.attendance} />
                  <span className="text-xs text-muted-foreground">
                    {new Date(rsvp.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

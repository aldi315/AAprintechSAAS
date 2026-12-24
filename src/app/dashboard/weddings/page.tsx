import { joinNames } from '@/lib/event-kinds'
import { PaymentBadge } from '@/presentation/backoffice/ui'
import { requireReseller, weddingScope } from '@/lib/reseller-guard'
import { getWeddingsByReseller } from '@/application/queries/wedding.queries'
import { Card, CardContent } from '@/components/ui/card'
import { StatusBadge } from '@/presentation/dashboard/components/ui/Badge'
import { EmptyState } from '@/presentation/dashboard/components/ui/EmptyState'
import { Button } from "@/components/ui/button"
import { BadgeCheck, Heart, Plus, Eye, CalendarDays, CalendarClock, ClipboardCheck, Palette, ScanLine, Sparkles, Users, CreditCard } from 'lucide-react'
import Link from 'next/link'
import { activeLabel, hasEnded } from '@/lib/active-period'
import { restricted } from '@/lib/invitation-lock'
import { billOf, commissionLabel } from '@/lib/features.shared'
import { WeddingActions } from './WeddingActions'

interface PageProps {
  searchParams: Promise<{ page?: string; search?: string }>
}

const MANAGE = [
  { label: 'Desain', icon: Palette, href: (id: string) => `/dashboard/weddings/${id}/editor` },
  { label: 'Fitur', icon: Sparkles, href: (id: string) => `/dashboard/weddings/${id}/fitur` },
  { label: 'Tamu', icon: Users, href: (id: string) => `/dashboard/guests?weddingId=${id}` },
  { label: 'RSVP', icon: ClipboardCheck, href: (id: string) => `/dashboard/rsvp?weddingId=${id}` },
  { label: 'Buku Tamu', icon: ScanLine, href: (id: string) => `/dashboard/checkin?weddingId=${id}` },
]

export default async function WeddingsPage({ searchParams }: PageProps) {
  const ctx = await requireReseller()
  const sp = await searchParams
  const page = Number(sp.page) || 1
  const search = sp.search ?? ''
  const { items, total, totalPages } = await getWeddingsByReseller(weddingScope(ctx), page, 12, search)

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Weddings</h1>
          <p className="text-sm text-muted-foreground mt-1">{total} undangan total</p>
        </div>
        <Button asChild>
          <Link href="/dashboard/weddings/new">
            <Plus className="w-4 h-4 mr-2" /> Buat Baru
          </Link>
        </Button>
      </div>

      {items.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <EmptyState
              icon={Heart}
              title="Belum ada undangan"
              description="Mulai buat undangan pernikahan digital pertama Anda."
              action={
                <Button asChild>
                  <Link href="/dashboard/weddings/new">
                    <Plus className="w-4 h-4 mr-2" /> Buat Undangan
                  </Link>
                </Button>
              }
            />
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {items.map((item) => ({ ...item, due: billOf(item).due })).map((w) => (
              <div key={w.id} className="group flex flex-col overflow-hidden rounded-xl border bg-card shadow-sm transition-shadow hover:shadow-md">
                <Link href={`/dashboard/weddings/${w.id}`} className="relative block aspect-[16/9] bg-muted overflow-hidden">
                  {w.templatePreview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={w.templatePreview} alt={w.templateName} loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-muted-foreground/40"><Heart className="w-10 h-10" /></div>
                  )}
                  <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3">
                    <span className="rounded-full bg-white/95 shadow-sm"><StatusBadge status={w.status} /></span>
                    <span className="rounded-full bg-white/95 shadow-sm"><PaymentBadge price={w.price} paidAt={w.paidAt} features={w.features} /></span>
                  </div>
                </Link>

                <div className="flex flex-1 flex-col gap-3 p-4">
                  <div className="min-w-0">
                    <Link href={`/dashboard/weddings/${w.id}`} className="block font-semibold text-foreground truncate hover:underline">
                      {joinNames(w.groomName, w.brideName)}
                    </Link>
                    <p className="font-mono text-xs text-muted-foreground truncate">/{w.slug}</p>
                  </div>

                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1"><CalendarDays className="w-3.5 h-3.5" />{w.eventsCount} acara</span>
                    <span className="inline-flex items-center gap-1"><Users className="w-3.5 h-3.5" />{w.guestsCount} tamu</span>
                    <span className="inline-flex items-center gap-1"><Eye className="w-3.5 h-3.5" />{w.viewCount} views</span>
                  </div>

                  <div className="text-xs text-muted-foreground space-y-0.5">
                    <p className="truncate">Template: <span className="text-foreground">{w.templateName}</span></p>
                    {w.customerName && <p className="truncate">Pelanggan: <span className="text-foreground">{w.customerName}</span></p>}
                  </div>

                  {w.commission.total > 0 && (
                    <p className="flex items-center justify-between gap-2 rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
                      <span>{commissionLabel(w.commission)}</span>
                      <span className="shrink-0 font-semibold text-foreground">Rp {w.commission.total.toLocaleString('id-ID')}</span>
                    </p>
                  )}

                  {/* Yang membayar pelanggannya; admin hanya mengonfirmasi */}
                  {w.due > 0 && ctx.isSuperAdmin && (
                    <div className="space-y-2 rounded-lg bg-muted px-3 py-2.5 text-xs">
                      <p className="flex items-center justify-between gap-2 text-muted-foreground">
                        <span>Belum dibayar{w.customerName ? ' pelanggan' : ''}</span>
                        <span className="shrink-0 font-semibold text-foreground">Rp {w.due.toLocaleString('id-ID')}</span>
                      </p>
                      <Link
                        href={`/admin/invitations?q=${encodeURIComponent(w.slug)}`}
                        className="flex items-center justify-center gap-1.5 rounded-lg border bg-card px-3 py-2 font-semibold text-foreground hover:bg-accent"
                      >
                        <BadgeCheck className="w-3.5 h-3.5" /> Konfirmasi pembayaran
                      </Link>
                    </div>
                  )}

                  {w.due > 0 && !ctx.isSuperAdmin && (
                    <Link
                      href={`/dashboard/weddings/${w.id}/bayar`}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90"
                    >
                      <CreditCard className="w-3.5 h-3.5" /> Bayar Rp {w.due.toLocaleString('id-ID')}
                    </Link>
                  )}

                  {w.activeUntil ? (
                    <div className={`rounded-lg px-3 py-2 text-xs ${hasEnded(w.activeUntil) ? 'bg-amber-100 text-amber-950 dark:bg-amber-500/15 dark:text-amber-200' : 'bg-muted text-foreground'}`}>
                      <p className="flex items-center gap-1.5 font-semibold">
                        <CalendarClock className="w-3.5 h-3.5 shrink-0" /> {activeLabel(w.activeUntil)}
                      </p>
                      {hasEnded(w.activeUntil) && (
                        <p className="mt-1">Tamu tidak bisa membukanya lagi. {ctx.isSuperAdmin ? 'Perpanjang dari menu Undangan di Admin.' : 'Hubungi admin untuk memperpanjang.'}</p>
                      )}
                    </div>
                  ) : w.paidAt && w.price > 0 && (
                    <p className="flex items-center gap-1.5 rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
                      <CalendarClock className="w-3.5 h-3.5 shrink-0" /> Masa aktif dihitung sejak Anda publish
                    </p>
                  )}

                  <nav aria-label={`Kelola ${joinNames(w.groomName, w.brideName)}`} className="mt-auto grid grid-cols-2 gap-2">
                    {MANAGE.map((m) => (
                      <Link key={m.label} href={m.href(w.id)} className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg last:odd:col-span-2 bg-primary/10 px-2 text-sm font-medium text-foreground transition-colors hover:bg-primary/20">
                        <m.icon className="size-4 shrink-0" /> {m.label}
                      </Link>
                    ))}
                  </nav>

                  <div className="space-y-2 border-t pt-3">
                    <p className="text-xs text-muted-foreground">
                      Dibuat {new Date(w.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta' })}
                    </p>
                    <WeddingActions
                      weddingId={w.id}
                      slug={w.slug}
                      status={w.status}
                      locked={restricted(ctx.role)}
                      paid={Boolean(w.paidAt)}
                      publishedBefore={Boolean(w.publishedAt)}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground">Halaman {page} dari {totalPages}</p>
              <div className="flex gap-2">
                {page > 1 && <Button variant="outline" size="sm" asChild><Link href={`/dashboard/weddings?page=${page - 1}`}>Prev</Link></Button>}
                {page < totalPages && <Button variant="outline" size="sm" asChild><Link href={`/dashboard/weddings?page=${page + 1}`}>Next</Link></Button>}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

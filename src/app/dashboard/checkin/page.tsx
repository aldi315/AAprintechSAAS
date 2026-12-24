import Link from 'next/link'
import { Contact, CreditCard, QrCode, UserCheck, Users } from 'lucide-react'
import { requireReseller, weddingScope } from '@/lib/reseller-guard'
import { getWeddingOptions } from '@/application/queries/wedding.queries'
import { getCheckInToken, getCheckInTotals, listCheckInGuests } from '@/application/queries/check-in.queries'
import { arrivalTime } from '@/lib/check-in'
import { joinNames } from '@/lib/event-kinds'
import { siteUrl } from '@/lib/site-url'
import { featureTerms } from '@/lib/features'
import { formatPrice } from '@/lib/features.shared'
import { prisma } from '@/lib/prisma'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { StatusBadge } from '@/presentation/dashboard/components/ui/Badge'
import { StatCard } from '@/presentation/dashboard/components/ui/StatCard'
import { EmptyState } from '@/presentation/dashboard/components/ui/EmptyState'
import { SearchForm } from '@/presentation/dashboard/components/ui/SearchForm'
import { WeddingFilter } from '../guests/WeddingFilter'
import { LinkPanel } from './LinkPanel'

interface PageProps {
  searchParams: Promise<{ weddingId?: string; tampil?: string; search?: string; page?: string }>
}

const PATH = '/dashboard/checkin'
const TABS = [
  { key: 'datang', label: 'Sudah datang', arrived: true },
  { key: 'belum', label: 'Belum datang', arrived: false },
  { key: 'semua', label: 'Semua', arrived: undefined },
] as const

export default async function CheckInAdminPage({ searchParams }: PageProps) {
  const scope = weddingScope(await requireReseller())
  const sp = await searchParams
  const page = Math.max(1, Math.trunc(Number(sp.page)) || 1)
  const search = (sp.search ?? '').trim()
  const tab = TABS.find((t) => t.key === sp.tampil) ?? TABS[0]

  const weddings = await getWeddingOptions(scope)
  const weddingId = sp.weddingId || (weddings.length === 1 ? weddings[0].id : '')
  const wedding = weddingId
    ? await prisma.wedding.findFirst({ where: { id: weddingId, ...scope }, select: { id: true, resellerId: true, customerId: true, status: true, groomName: true, brideName: true, timezone: true, features: { where: { feature: 'qr' }, select: { feature: true, price: true, paidAt: true } } } })
    : null

  const header = (
    <>
      <div>
        <h1 className="text-2xl font-bold text-foreground">Buku Tamu</h1>
        <p className="mt-1 text-sm text-muted-foreground">Catat tamu yang datang di hari acara dengan scan QR.</p>
      </div>
      {weddings.length > 1 && (
        <WeddingFilter path={PATH} emptyLabel="Pilih undangan" value={wedding?.id ?? ''} weddings={weddings} />
      )}
    </>
  )
  if (!wedding) {
    return (
      <div className="space-y-6">
        {header}
        <Card><CardContent className="pt-6"><EmptyState icon={Contact} title={weddings.length ? 'Pilih undangan dulu' : 'Belum ada undangan'} description={weddings.length ? 'Buku tamu dibuat terpisah untuk setiap undangan.' : 'Buat undangan lebih dulu, lalu tambahkan tamunya.'} /></CardContent></Card>
      </div>
    )
  }

  const qr = wedding.features[0]
  const [{ prices }, token, totals, { items, total, totalPages }] = await Promise.all([
    featureTerms(wedding.resellerId, Boolean(wedding.customerId)),
    getCheckInToken(wedding.id),
    getCheckInTotals(wedding.id),
    listCheckInGuests(wedding.id, { search, arrived: tab.arrived, page }),
  ])
  const href = (params: Record<string, string | undefined>) => {
    const q = new URLSearchParams()
    for (const [k, v] of Object.entries({ weddingId: sp.weddingId, tampil: tab.key, search: search || undefined, ...params })) if (v) q.set(k, v)
    return `${PATH}?${q}`
  }
  const waiting = totals.guests - totals.arrived

  return (
    <div className="space-y-6">
      {header}

      {!qr?.paidAt ? (
        <div className="flex flex-col gap-4 rounded-xl border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="font-semibold text-foreground">QR Check-in {qr ? 'menunggu pembayaran' : 'belum dipilih'}</p>
            <p className="max-w-[65ch] text-sm text-muted-foreground">
              Fitur tambahan {formatPrice(qr?.price ?? prices.qr)} per undangan. Setiap tamu mendapat QR di undangannya, dan petugas memindainya dari HP tanpa akun.
            </p>
          </div>
          <Button asChild className="shrink-0">
            {qr
              ? <Link href={`/dashboard/weddings/${wedding.id}/bayar`}><CreditCard /> Bayar</Link>
              : <Link href={`/dashboard/weddings/${wedding.id}/fitur`}><QrCode /> Tambah QR Check-in</Link>}
          </Button>
        </div>
      ) : wedding.status !== 'PUBLISHED' ? (
        <p className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200">
          Undangan ini belum publish. QR tamu bisa diaktifkan setelah publish.{' '}
          <Link href={`/dashboard/weddings/${wedding.id}/bayar`} className="font-semibold underline underline-offset-4">Bayar & publish</Link>
        </p>
      ) : (
        <LinkPanel weddingId={wedding.id} url={token && `${siteUrl()}/buku-tamu/${token}`} hosts={joinNames(wedding.groomName, wedding.brideName)} />
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard title="Sudah datang" value={totals.arrived} icon={UserCheck} description={`dari ${totals.guests} tamu`} />
        <StatCard title="Jumlah orang" value={totals.people} icon={Users} description="yang sudah datang" />
        <StatCard title="Belum datang" value={waiting} icon={Contact} />
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <nav aria-label="Saring tamu" className="flex flex-wrap gap-1">
          {TABS.map((t) => (
            <Link key={t.key} href={href({ tampil: t.key })} aria-current={t.key === tab.key ? 'page' : undefined} className={`rounded-lg px-3 py-1.5 text-sm font-medium ${t.key === tab.key ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'}`}>
              {t.label} ({t.arrived === undefined ? totals.guests : t.arrived ? totals.arrived : waiting})
            </Link>
          ))}
        </nav>
        <SearchForm action={PATH} value={search} placeholder="Cari nama tamu" keep={{ weddingId: sp.weddingId, tampil: tab.key }} />
      </div>

      {items.length ? (
        <div className="rounded-md border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nama Tamu</TableHead>
                <TableHead>Datang</TableHead>
                <TableHead>Jumlah</TableHead>
                <TableHead>RSVP</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((g) => (
                <TableRow key={g.id}>
                  <TableCell className="whitespace-normal font-medium">{g.name}</TableCell>
                  <TableCell>
                    {g.arrivedAt
                      ? `${new Date(g.arrivedAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', timeZone: wedding.timezone })}, ${arrivalTime(g.arrivedAt, wedding.timezone)}`
                      : <span className="text-muted-foreground">Belum</span>}
                  </TableCell>
                  <TableCell className="text-muted-foreground">{g.arrivedAt ? `${g.people} orang` : '-'}</TableCell>
                  <TableCell><StatusBadge status={g.attendance} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <Card>
          <CardContent className="pt-6">
            <EmptyState
              icon={UserCheck}
              title={search ? `Tidak ada tamu bernama "${search}"` : tab.arrived ? 'Belum ada tamu yang datang' : 'Tidak ada tamu di sini'}
              description={search ? 'Periksa ejaannya, atau pilih Semua.' : tab.arrived ? 'Nama tamu muncul di sini setelah QR-nya di-scan.' : 'Tambahkan tamu di menu Tamu agar mereka mendapat QR.'}
            />
          </CardContent>
        </Card>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground">Halaman {page} dari {totalPages} ({total} tamu)</p>
          <div className="flex gap-2">
            {page > 1 && <Button variant="outline" size="sm" asChild><Link href={href({ page: String(page - 1) })}>Sebelumnya</Link></Button>}
            {page < totalPages && <Button variant="outline" size="sm" asChild><Link href={href({ page: String(page + 1) })}>Berikutnya</Link></Button>}
          </div>
        </div>
      )}
    </div>
  )
}

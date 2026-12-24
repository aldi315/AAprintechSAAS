import { requireReseller, weddingScope } from '@/lib/reseller-guard'
import { getRsvpsByReseller } from '@/application/queries/guest.queries'
import { Card, CardContent } from '@/components/ui/card'
import { StatCard } from '@/presentation/dashboard/components/ui/StatCard'
import { StatusBadge } from '@/presentation/dashboard/components/ui/Badge'
import { EmptyState } from '@/presentation/dashboard/components/ui/EmptyState'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { ClipboardCheck, FileSpreadsheet, FileText, ScanLine, UserCheck, UserX, HelpCircle } from 'lucide-react'
import Link from 'next/link'
import { SearchForm } from '@/presentation/dashboard/components/ui/SearchForm'
import { getWeddingOptions } from '@/application/queries/wedding.queries'
import { WeddingFilter } from '../guests/WeddingFilter'
import { RSVP_FILTERS, rsvpDate } from '@/lib/rsvp-export'
import { WishCell } from './WishCell'
import { deleteWishAction } from './_actions/wish.actions'

interface PageProps {
  searchParams: Promise<{ page?: string; filter?: string; search?: string; weddingId?: string }>
}

export default async function RsvpPage({ searchParams }: PageProps) {
  const ctx = await requireReseller()
  const sp = await searchParams
  const page = Math.max(1, Math.trunc(Number(sp.page)) || 1)
  // Nilai asing di alamat dianggap "Semua", bukan diteruskan ke database
  const filter = RSVP_FILTERS.find((f) => f.key === sp.filter)?.key ?? 'ALL'
  const search = (sp.search ?? '').trim()
  const weddingId = typeof sp.weddingId === 'string' ? sp.weddingId : ''
  const href = (params: { filter?: string; page?: number }) => {
    const q = new URLSearchParams({ filter: params.filter ?? filter })
    if (weddingId) q.set('weddingId', weddingId)
    if (search) q.set('search', search)
    if (params.page) q.set('page', String(params.page))
    return `/dashboard/rsvp?${q}`
  }

  const scope = weddingScope(ctx)
  const [{ items, total, totalPages, stats }, weddings] = await Promise.all([
    getRsvpsByReseller({ ...scope, ...(weddingId ? { id: weddingId } : {}) }, filter, page, 20, search),
    getWeddingOptions(scope),
  ])

  const exportHref = (format: 'xlsx' | 'pdf') => `/dashboard/rsvp/export?${new URLSearchParams({ format, filter, ...(weddingId ? { weddingId } : {}), ...(search ? { search } : {}) })}`

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">RSVP</h1>
          <p className="text-sm text-muted-foreground mt-1">Monitor konfirmasi kehadiran tamu.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {total > 0 && (
            <>
              <Button variant="outline" asChild><a href={exportHref('xlsx')} download><FileSpreadsheet /> Unduh Excel</a></Button>
              <Button variant="outline" asChild><a href={exportHref('pdf')} download><FileText /> Unduh PDF</a></Button>
            </>
          )}
          <Button asChild><Link href={`/dashboard/checkin${weddingId ? `?weddingId=${weddingId}` : ''}`}><ScanLine /> Scan Tamu</Link></Button>
        </div>
      </div>

      {weddings.length > 1 && (
        <WeddingFilter path="/dashboard/rsvp" value={weddingId} weddings={weddings} />
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total RSVP" value={stats.total} icon={ClipboardCheck} />
        <StatCard title="Hadir" value={stats.attending} icon={UserCheck} description={`${stats.totalExpectedGuests} total tamu`} />
        <StatCard title="Tidak Hadir" value={stats.notAttending} icon={UserX} />
        <StatCard title="Mungkin" value={stats.maybe} icon={HelpCircle} />
      </div>

      {/* Filter & pencarian */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex gap-1 bg-muted rounded-lg p-1 w-fit">
        {RSVP_FILTERS.map((f) => (
          <Link
            key={f.key}
            href={href({ filter: f.key })}
            className={`px-4 py-1.5 rounded-md text-xs font-medium transition-colors ${
              filter === f.key ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {f.label}
          </Link>
        ))}
      </div>
      <SearchForm action="/dashboard/rsvp" value={search} placeholder="Cari nama tamu" keep={{ filter, weddingId }} />
      </div>

      {items.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <EmptyState icon={ClipboardCheck} title={search ? `Tidak ada tamu bernama "${search}"` : filter === 'ALL' ? 'Belum ada RSVP' : 'Tidak ada RSVP di filter ini'} description={search ? 'Periksa ejaannya, atau pilih Semua.' : filter === 'ALL' ? 'Tamu belum mengisi konfirmasi kehadiran.' : 'Pilih Semua untuk melihat jawaban lainnya.'} />
          </CardContent>
        </Card>
      ) : (
        <div className="rounded-md border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nama Tamu</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Jumlah</TableHead>
                <TableHead>Undangan</TableHead>
                <TableHead>Ucapan</TableHead>
                <TableHead>Tanggal</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium">{r.guestName}</TableCell>
                  <TableCell><StatusBadge status={r.attendance} /></TableCell>
                  <TableCell className="text-muted-foreground">{r.totalGuest} orang</TableCell>
                  <TableCell className="text-muted-foreground text-xs">{r.weddingTitle}</TableCell>
                  <TableCell className="whitespace-normal align-top"><WishCell id={r.id} message={r.message} guestName={r.guestName} onDelete={deleteWishAction} /></TableCell>
                  <TableCell className="text-muted-foreground text-xs">
                    {rsvpDate(r.createdAt, r.timezone)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {totalPages > 1 && (
            <div className="flex items-center justify-between px-6 py-3 border-t border-border">
              <p className="text-xs text-muted-foreground">Halaman {page} dari {totalPages}</p>
              <div className="flex gap-2">
                {page > 1 && <Button variant="outline" size="sm" asChild><Link href={href({ page: page - 1 })}>Sebelumnya</Link></Button>}
                {page < totalPages && <Button variant="outline" size="sm" asChild><Link href={href({ page: page + 1 })}>Berikutnya</Link></Button>}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

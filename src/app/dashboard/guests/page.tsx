import Link from 'next/link'
import { Plus, Users } from 'lucide-react'
import { requireReseller, weddingScope } from '@/lib/reseller-guard'
import { getGuestCounts, getGuestsByReseller, getGuestWedding } from '@/application/queries/guest.queries'
import { getWeddingOptions } from '@/application/queries/wedding.queries'
import { Card, CardContent } from '@/components/ui/card'
import { EmptyState } from '@/presentation/dashboard/components/ui/EmptyState'
import { Button } from '@/components/ui/button'
import { GuestList } from './GuestList'
import { MessageEditor } from './MessageEditor'
import { WeddingFilter } from './WeddingFilter'

interface PageProps {
  searchParams: Promise<{ page?: string; search?: string; weddingId?: string; kirim?: string; tambah?: string; lewat?: string }>
}

const PER_PAGE = 50

export default async function GuestsPage({ searchParams }: PageProps) {
  const ctx = await requireReseller()
  const scope = weddingScope(ctx)
  const sp = await searchParams
  const page = Math.max(1, Number(sp.page) || 1)
  const search = sp.search ?? ''
  const unsent = sp.kirim === 'belum'

  const weddings = await getWeddingOptions(scope)
  // Pelanggan umumnya hanya punya satu undangan, jadi tidak perlu memilih
  const weddingId = sp.weddingId || (weddings.length === 1 ? weddings[0].id : undefined)
  const [{ items, total, totalPages }, counts, wedding] = await Promise.all([
    getGuestsByReseller(scope, page, PER_PAGE, search, weddingId, unsent),
    getGuestCounts(scope, weddingId),
    weddingId ? getGuestWedding(scope, weddingId) : null,
  ])

  const href = (params: Record<string, string | undefined>) => {
    const q = new URLSearchParams()
    for (const [k, v] of Object.entries({ weddingId: sp.weddingId, search: search || undefined, kirim: unsent ? 'belum' : undefined, ...params })) if (v) q.set(k, v)
    return `/dashboard/guests${q.size ? `?${q}` : ''}`
  }
  const newHref = `/dashboard/guests/new${weddingId ? `?weddingId=${weddingId}` : ''}`
  const added = Number(sp.tambah) || 0
  const skipped = Number(sp.lewat) || 0
  const tab = (active: boolean) => `rounded-lg px-3 py-1.5 text-sm font-medium ${active ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'}`

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Daftar Tamu</h1>
          <p className="text-sm text-muted-foreground mt-1">{counts.total} tamu, {counts.total - counts.unsent} sudah dikirim</p>
        </div>
        <Button asChild>
          <Link href={newHref}><Plus /> Tambah Tamu</Link>
        </Button>
      </div>

      {(added > 0 || skipped > 0) && (
        <p role="status" className="rounded-lg bg-muted px-4 py-3 text-sm text-foreground">
          {added} tamu ditambahkan.{skipped > 0 && ` ${skipped} dilewati karena sudah ada di daftar.`}
        </p>
      )}

      {weddings.length > 1 && (
        <WeddingFilter value={weddingId ?? ''} weddings={weddings} />
      )}

      {wedding ? (
        <>
          {wedding.status !== 'PUBLISHED' && (
            <p className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200">
              Undangan ini belum publish, jadi tamu belum bisa membukanya. Tombol WhatsApp, Facebook, dan DM Instagram muncul setelah publish.{' '}
              <Link href={`/dashboard/weddings/${wedding.id}/bayar`} className="font-semibold underline underline-offset-4">Bayar & publish</Link>
            </p>
          )}
          {wedding.status === 'PUBLISHED' && wedding.expired && (
            <p className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200">
              Masa aktif undangan ini sudah berakhir, jadi tamu tidak bisa membukanya lagi. Hubungi admin untuk memperpanjang.
            </p>
          )}
          <MessageEditor key={wedding.id} weddingId={wedding.id} initial={wedding.message} hosts={wedding.hosts} />
        </>
      ) : weddings.length > 1 && (
        <p className="text-sm text-muted-foreground">Pilih satu undangan untuk mengubah teks pengantarnya.</p>
      )}

      {counts.total > 0 && (
        <nav aria-label="Saring tamu" className="flex gap-1">
          <Link href={href({ kirim: undefined })} className={tab(!unsent)}>Semua ({counts.total})</Link>
          <Link href={href({ kirim: 'belum' })} className={tab(unsent)}>Belum dikirim ({counts.unsent})</Link>
        </nav>
      )}

      {items.some((g) => g.canSend) && (
        <p className="text-sm text-muted-foreground">
          WhatsApp langsung berisi teks pengantar. Untuk Facebook dan DM Instagram, teksnya tersalin otomatis: pilih penerimanya, lalu tempel.
        </p>
      )}

      {items.length > 0 ? (
        <GuestList key={`${unsent}`} guests={items} startNo={(page - 1) * PER_PAGE + 1} showSlug={!weddingId} />
      ) : (
        <Card>
          <CardContent className="pt-6">
            <EmptyState
              icon={Users}
              title={counts.total ? 'Tidak ada tamu di sini' : 'Belum ada tamu'}
              description={unsent && counts.total ? 'Semua undangan sudah dikirim.' : 'Masukkan banyak nama sekaligus, lalu kirim undangannya satu per satu.'}
              action={<Button asChild><Link href={newHref}><Plus /> Tambah Tamu</Link></Button>}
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

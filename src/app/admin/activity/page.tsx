import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { getActivityLogs } from '@/application/queries/activity.queries'
import { ACTIVITY_ROLES, activityLabel } from '@/lib/activity.shared'
import { requireSuperAdmin } from '@/lib/session'
import { SearchForm } from '@/presentation/dashboard/components/ui/SearchForm'

const PATH = '/admin/activity'
const ROLE_LABEL: Record<string, string> = { MEMBER: 'Pelanggan', RESELLER: 'Reseller', SUPER_ADMIN: 'Admin' }

const day = (d: Date) => d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta' })
const time = (d: Date) => d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' })

export default async function AdminActivityPage({ searchParams }: { searchParams: Promise<{ role?: string; search?: string; user?: string; page?: string }> }) {
  await requireSuperAdmin()
  const sp = await searchParams
  const role = ACTIVITY_ROLES.find((r) => r.key === sp.role)?.key ?? 'semua'
  const search = typeof sp.search === 'string' ? sp.search.trim().slice(0, 100) : ''
  const userId = typeof sp.user === 'string' ? sp.user.slice(0, 50) : ''
  const page = Math.max(1, Math.trunc(Number(sp.page)) || 1)
  const { items, total, totalPages, userName } = await getActivityLogs({ role, search, userId, page })
  const href = (params: { role?: string; page?: number }) =>
    `${PATH}?${new URLSearchParams({ role: params.role ?? role, ...(search ? { search } : {}), ...(userId ? { user: userId } : {}), ...(params.page ? { page: String(params.page) } : {}) })}`

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Log Aktivitas</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {userName ? <>Aktivitas {userName}. <Link href={PATH} className="font-medium text-foreground underline underline-offset-4">Lihat semua pengguna</Link></> : 'Siapa melakukan apa dan kapan: pelanggan, reseller, dan admin.'}
        </p>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Satu pengguna hanya punya satu peran, jadi saringan peran tidak berguna */}
        {!userId && (
          <div className="flex w-fit gap-1 rounded-lg bg-muted p-1">
            {ACTIVITY_ROLES.map((r) => (
              <Link key={r.key} href={href({ role: r.key })} aria-current={r.key === role ? 'page' : undefined}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors sm:px-4 ${r.key === role ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}>
                {r.label}
              </Link>
            ))}
          </div>
        )}
        <SearchForm action={PATH} value={search} placeholder="Cari nama, email, atau aktivitas" keep={{ role: userId ? undefined : role, user: userId || undefined }} />
      </div>

      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Waktu</TableHead>
              <TableHead className="hidden sm:table-cell">Pengguna</TableHead>
              <TableHead>Aktivitas</TableHead>
              <TableHead className="hidden sm:table-cell">Toko</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((log) => (
              <TableRow key={log.id}>
                <TableCell className="align-top">
                  <p>{day(log.createdAt)}</p>
                  <p className="text-xs text-muted-foreground">{time(log.createdAt)}</p>
                </TableCell>
                <TableCell className="hidden align-top sm:table-cell">
                  <p className="flex items-center gap-2">
                    {log.userId ? <Link href={`${PATH}?user=${log.userId}`} className="font-medium hover:underline">{log.actorName}</Link> : <span className="font-medium">{log.actorName}</span>}
                    <Badge variant="secondary">{log.actorRole ? ROLE_LABEL[log.actorRole] ?? log.actorRole : 'Tanpa akun'}</Badge>
                  </p>
                  {log.actorEmail && <p className="text-xs text-muted-foreground">{log.actorEmail}</p>}
                </TableCell>
                <TableCell className="whitespace-normal align-top sm:min-w-56">
                  {/* Layar kecil: kolom Pengguna disembunyikan, jadi namanya ditulis di sini */}
                  <p className="font-medium sm:hidden">{log.userId ? <Link href={`${PATH}?user=${log.userId}`} className="underline-offset-4 hover:underline">{log.actorName}</Link> : log.actorName}</p>
                  <p>{activityLabel(log.action)}</p>
                  {log.detail && <p className="break-words text-xs text-muted-foreground">{log.detail}</p>}
                </TableCell>
                <TableCell className="hidden align-top text-muted-foreground sm:table-cell">{log.reseller?.businessName ?? '-'}</TableCell>
              </TableRow>
            ))}
            {items.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="h-24 whitespace-normal text-center text-muted-foreground">
                  {search ? 'Tidak ada aktivitas yang cocok dengan pencarian ini.' : 'Belum ada aktivitas yang tercatat.'}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground">Halaman {page} dari {totalPages} ({total} aktivitas)</p>
          <div className="flex gap-2">
            {page > 1 && <Link href={href({ page: page - 1 })} className="rounded-lg border px-3 py-1.5 text-sm hover:bg-muted">Sebelumnya</Link>}
            {page < totalPages && <Link href={href({ page: page + 1 })} className="rounded-lg border px-3 py-1.5 text-sm hover:bg-muted">Berikutnya</Link>}
          </div>
        </div>
      )}
    </div>
  )
}

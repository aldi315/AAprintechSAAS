import Link from 'next/link'
import { Search } from 'lucide-react'
import { getAllResellers } from '@/application/queries/admin.queries'
import { getAccessState, type AccessState } from '@/core/entities/subscription.entity'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { TenantActions } from './_components/TenantActions'

const ROOT_DOMAIN = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'aaprintech.com'

const FILTERS = [
  { key: 'all', label: 'Semua' },
  { key: 'trial', label: 'Trial berjalan' },
  { key: 'ended', label: 'Trial berakhir' },
  { key: 'active', label: 'Aktif' },
] as const

type FilterKey = (typeof FILTERS)[number]['key']

const FILTER_STATE: Record<Exclude<FilterKey, 'all'>, AccessState> = {
  trial: 'TRIAL',
  ended: 'TRIAL_ENDED',
  active: 'ACTIVE',
}

const STATE_STYLE: Record<AccessState, { label: string; className: string }> = {
  TRIAL: { label: 'Trial', className: 'bg-amber-100 text-amber-900 dark:bg-amber-500/15 dark:text-amber-300' },
  TRIAL_ENDED: { label: 'Trial berakhir', className: 'bg-red-100 text-red-800 dark:bg-red-500/15 dark:text-red-300' },
  ACTIVE: { label: 'Aktif', className: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300' },
  INACTIVE: { label: 'Nonaktif', className: 'bg-muted text-muted-foreground' },
  CANCELLED: { label: 'Dibatalkan', className: 'bg-muted text-muted-foreground' },
}

const relative = new Intl.RelativeTimeFormat('id', { numeric: 'auto' })

function describeTrial(trialEndsAt: Date | null, now: Date) {
  if (!trialEndsAt) return null
  const diffMin = Math.round((new Date(trialEndsAt).getTime() - now.getTime()) / 60000)
  const abs = Math.abs(diffMin)
  const text = abs >= 1440
    ? relative.format(Math.round(diffMin / 1440), 'day')
    : abs >= 60
      ? relative.format(Math.round(diffMin / 60), 'hour')
      : relative.format(diffMin, 'minute')
  return `Berakhir ${text}`
}

const formatDate = (d: Date | string) =>
  new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta' }).format(new Date(d))

export default async function AdminResellersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>
}) {
  const { status, q } = await searchParams
  const filter: FilterKey = FILTERS.some((f) => f.key === status) ? (status as FilterKey) : 'all'
  const query = (q ?? '').trim().toLowerCase()
  const now = new Date()

  const allResellers = await getAllResellers()
  // Akun milik platform (house account Super Admin) tidak ditampilkan
  const tenants = allResellers
    .filter((t: any) => t.owner?.role === 'RESELLER')
    .map((t: any) => ({ ...t, state: getAccessState(t, now) as AccessState }))

  const counts = {
    all: tenants.length,
    trial: tenants.filter((t: any) => t.state === 'TRIAL').length,
    ended: tenants.filter((t: any) => t.state === 'TRIAL_ENDED').length,
    active: tenants.filter((t: any) => t.state === 'ACTIVE').length,
  }

  const rows = tenants.filter((t: any) => {
    if (filter !== 'all' && t.state !== FILTER_STATE[filter]) return false
    if (!query) return true
    return [t.businessName, t.slug, t.customDomain, t.owner?.name, t.owner?.email]
      .some((v: string | null) => v?.toLowerCase().includes(query))
  })

  const hrefFor = (key: FilterKey) => {
    const params = new URLSearchParams()
    if (key !== 'all') params.set('status', key)
    if (query) params.set('q', query)
    const s = params.toString()
    return s ? `/admin/resellers?${s}` : '/admin/resellers'
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Reseller</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Reseller yang dibuat admin, beserta pelanggan, undangan, dan status langganannya.
          </p>
        </div>
        <form className="relative w-full sm:w-72" action="/admin/resellers">
          {filter !== 'all' && <input type="hidden" name="status" value={filter} />}
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <label htmlFor="tenant-search" className="sr-only">Cari reseller</label>
          <input
            id="tenant-search"
            name="q"
            defaultValue={q ?? ''}
            placeholder="Cari nama, email, atau domain"
            className="h-10 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
          />
        </form>
      </div>

      <nav className="flex gap-1 overflow-x-auto border-b border-border" aria-label="Filter status">
        {FILTERS.map((f) => {
          const active = f.key === filter
          return (
            <Link
              key={f.key}
              href={hrefFor(f.key)}
              aria-current={active ? 'page' : undefined}
              className={`-mb-px flex shrink-0 items-center gap-2 border-b-2 px-3 py-2.5 text-sm transition-colors ${
                active
                  ? 'border-primary font-semibold text-foreground'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              {f.label}
              <span className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${active ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                {counts[f.key]}
              </span>
            </Link>
          )
        })}
      </nav>

      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="min-w-56">Akun</TableHead>
              <TableHead className="text-right">Pelanggan</TableHead>
              <TableHead className="min-w-48">Domain</TableHead>
              <TableHead className="min-w-40">Status</TableHead>
              <TableHead className="text-right">Undangan</TableHead>
              <TableHead>Terdaftar</TableHead>
              <TableHead className="w-12"><span className="sr-only">Aksi</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="py-12 text-center text-sm text-muted-foreground">
                  {query ? `Tidak ada reseller yang cocok dengan "${q}".` : 'Belum ada reseller di kategori ini. Tambahkan reseller dari menu Pengguna.'}
                </TableCell>
              </TableRow>
            )}
            {rows.map((t: any) => {
              const style = STATE_STYLE[t.state as AccessState] ?? STATE_STYLE.INACTIVE
              const trialText = t.state === 'TRIAL' || t.state === 'TRIAL_ENDED' ? describeTrial(t.trialEndsAt, now) : null
              return (
                <TableRow key={t.id}>
                  <TableCell>
                    <p className="font-medium text-foreground">{t.businessName}</p>
                    <p className="text-xs text-muted-foreground">{t.owner?.name} ({t.owner?.email})</p>
                  </TableCell>
                  <TableCell>
                    <span className="block text-right tabular-nums">{t._count.customers}</span>
                  </TableCell>
                  <TableCell>
                    <p className="font-mono text-xs text-foreground">{t.slug}.{ROOT_DOMAIN}</p>
                    {t.customDomain && <p className="mt-1 font-mono text-xs text-muted-foreground">{t.customDomain}</p>}
                  </TableCell>
                  <TableCell>
                    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${style.className}`}>
                      {style.label}
                    </span>
                    {trialText && <p className="mt-1 text-xs text-muted-foreground">{trialText}</p>}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{t._count.weddings}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{formatDate(t.createdAt)}</TableCell>
                  <TableCell>
                    <TenantActions resellerId={t.id} state={t.state} name={t.businessName} />
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

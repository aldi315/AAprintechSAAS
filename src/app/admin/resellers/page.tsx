import Link from 'next/link'
import { ExternalLink, MessageCircle, Search } from 'lucide-react'
import { getAllResellers } from '@/application/queries/admin.queries'
import { getAccessState, type AccessState } from '@/core/entities/subscription.entity'
import { Button } from '@/components/ui/button'
import { formatWhatsapp, waLink } from '@/lib/phone'
import { resellerPaymentOf } from '@/lib/reseller-payment'
import { readableOn, storeAddress, storeSettingsOf } from '@/lib/reseller-store'
import { TenantActions } from './_components/TenantActions'

const FILTERS = [
  { key: 'all', label: 'Semua' },
  { key: 'active', label: 'Aktif' },
  { key: 'inactive', label: 'Nonaktif' },
] as const

type FilterKey = (typeof FILTERS)[number]['key']

const FILTER_STATE: Record<Exclude<FilterKey, 'all'>, AccessState> = {
  active: 'ACTIVE',
  inactive: 'INACTIVE',
}

const STATE_STYLE: Record<AccessState, { label: string; className: string }> = {
  ACTIVE: { label: 'Aktif', className: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300' },
  INACTIVE: { label: 'Nonaktif', className: 'bg-muted text-muted-foreground' },
}

type Tenant = Awaited<ReturnType<typeof getAllResellers>>[number] & { state: AccessState }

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

  const allResellers = await getAllResellers()
  // Akun milik platform (house account Super Admin) tidak ditampilkan
  const tenants = allResellers
    .filter((t) => t.owner?.role === 'RESELLER')
    .map((t) => ({ ...t, state: getAccessState(t) }))

  const counts = {
    all: tenants.length,
    active: tenants.filter((t) => t.state === 'ACTIVE').length,
    inactive: tenants.filter((t) => t.state === 'INACTIVE').length,
  }

  const rows = tenants.filter((t) => {
    if (filter !== 'all' && t.state !== FILTER_STATE[filter]) return false
    if (!query) return true
    return [t.businessName, t.slug, t.owner?.name, t.owner?.email]
      .some((v) => v?.toLowerCase().includes(query))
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
            Reseller yang dibuat admin, beserta pelanggan, undangan, dan statusnya (Aktif atau Nonaktif).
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
            placeholder="Cari nama, email, atau slug"
            className="h-10 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
          />
        </form>
      </div>

      <nav className="flex gap-1 overflow-x-auto overflow-y-hidden border-b border-border" aria-label="Filter status">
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

      {rows.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center text-sm text-muted-foreground">
          {query ? `Tidak ada reseller yang cocok dengan "${q}".` : 'Belum ada reseller di kategori ini. Tambahkan reseller dari menu Pengguna.'}
        </p>
      ) : (
        // auto-fit: kartu melebar mengisi baris, jadi sisi kanan tidak kosong saat resellernya sedikit
        <ul className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(100%,19rem),1fr))]">
          {rows.map((t) => <ResellerCard key={t.id} tenant={t} />)}
        </ul>
      )}
    </div>
  )
}

function ResellerCard({ tenant: t }: { tenant: Tenant }) {
  const style = STATE_STYLE[t.state]
  const { logoUrl, primaryColor } = storeSettingsOf(t.settings)
  const { whatsapp } = resellerPaymentOf(t.settings)
  const active = t.state === 'ACTIVE'

  return (
    <li className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5">
      <div className="flex items-start gap-3">
        {logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- logo unggahan reseller, alamatnya bisa dari mana saja
          <img src={logoUrl} alt="" className="size-12 shrink-0 rounded-xl border border-border bg-white object-contain p-1" />
        ) : (
          <span className="flex size-12 shrink-0 items-center justify-center rounded-xl text-lg font-bold" style={{ background: primaryColor, color: readableOn(primaryColor) }} aria-hidden="true">
            {t.businessName.trim().charAt(0).toUpperCase()}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold leading-snug text-foreground [overflow-wrap:anywhere]">{t.businessName}</h2>
          <p className="truncate text-sm text-muted-foreground">{t.owner?.name}</p>
          <p className="truncate text-xs text-muted-foreground" title={t.owner?.email}>{t.owner?.email}</p>
        </div>
        <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${style.className}`}>{style.label}</span>
      </div>

      <dl className="grid grid-cols-2 gap-2 rounded-xl bg-muted/60 px-3 py-3 text-center">
        {[['Pelanggan', t._count.customers], ['Undangan', t._count.weddings]].map(([label, value]) => (
          <div key={label} className="flex min-w-0 flex-col-reverse justify-end">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="text-lg font-semibold tabular-nums text-foreground">{value}</dd>
          </div>
        ))}
      </dl>

      <dl className="space-y-1.5 text-sm">
        <div className="flex gap-3">
          <dt className="w-20 shrink-0 text-muted-foreground">Toko</dt>
          <dd className="min-w-0 font-mono text-xs leading-5 text-foreground [overflow-wrap:anywhere]">{storeAddress('')}<wbr />{t.slug}</dd>
        </div>
        <div className="flex gap-3">
          <dt className="w-20 shrink-0 text-muted-foreground">WhatsApp</dt>
          <dd className="text-foreground">{whatsapp ? formatWhatsapp(whatsapp) : 'Belum diisi, form pesanan belum aktif'}</dd>
        </div>
        <div className="flex gap-3">
          <dt className="w-20 shrink-0 text-muted-foreground">Terdaftar</dt>
          <dd className="text-foreground">{formatDate(t.createdAt)}</dd>
        </div>
      </dl>

      <div className="mt-auto flex flex-wrap gap-2 border-t border-border pt-4">
        {/* Toko reseller nonaktif disembunyikan, jadi tidak ada yang bisa dibuka */}
        {active && <Button variant="outline" size="lg" render={<a href={`/${t.slug}`} target="_blank" rel="noopener noreferrer" />} nativeButton={false}><ExternalLink /> Buka Katalog</Button>}
        {whatsapp && <Button variant="outline" size="lg" render={<a href={waLink(whatsapp)} target="_blank" rel="noopener noreferrer" />} nativeButton={false}><MessageCircle /> WhatsApp</Button>}
        <TenantActions resellerId={t.id} state={t.state} name={t.businessName} />
      </div>
    </li>
  )
}

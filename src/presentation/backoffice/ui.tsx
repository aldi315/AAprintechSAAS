import { billOf, formatPrice, type ChosenFeature } from '@/lib/features.shared'
import Link from 'next/link'
import { ArrowRight, Plus, type LucideIcon } from 'lucide-react'

export function PageHeader({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="dash-rise flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">{title}</h1>
        {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
      </div>
      {action && <div className="flex shrink-0 flex-wrap items-center gap-2">{action}</div>}
    </div>
  )
}

const TILE_TONES = {
  primary: 'bg-accent text-accent-foreground',
  green: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400',
  orange: 'bg-orange-50 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400',
  blue: 'bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-400',
  violet: 'bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400',
}

/** Kartu angka ringkas: ikon berwarna di kiri, label kecil, angka besar (seperti referensi). */
export function StatTile({
  label,
  value,
  icon: Icon,
  note,
  suffix,
  tone = 'primary',
  delay = 0,
}: {
  label: string
  value: string | number
  icon: LucideIcon
  note?: string
  /** teks kecil setelah angka, mis. "/ 12" */
  suffix?: string
  /** warna ikon; seperti referensi, tiap kartu boleh punya warna lembut sendiri */
  tone?: keyof typeof TILE_TONES
  delay?: number
}) {
  return (
    <div
      style={{ ['--delay' as string]: `${delay}ms` }}
      className="dash-rise group flex items-center gap-4 rounded-2xl bg-card p-4 ring-1 ring-black/[0.04] shadow-[0_1px_2px_rgba(16,24,40,0.04)] dark:ring-white/[0.06] transition-[box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-foreground/5 sm:p-5"
    >
      <span className={`flex size-12 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-105 ${TILE_TONES[tone]}`}>
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="truncate text-xs font-medium text-muted-foreground">{label}</p>
        <p className="mt-0.5 flex items-baseline gap-1 truncate text-2xl font-semibold tabular-nums tracking-tight text-foreground">
          {value}
          {suffix && <span className="text-xs font-normal text-muted-foreground">{suffix}</span>}
        </p>
        {note && <p className="truncate text-xs font-medium text-(--bo-link)">{note}</p>}
      </div>
    </div>
  )
}

export function Panel({
  title,
  description,
  href,
  linkLabel = 'Semua',
  action,
  className = '',
  delay = 0,
  children,
}: {
  title: string
  description?: string
  href?: string
  linkLabel?: string
  /** Kontrol di kanan judul (mis. tab rentang waktu) */
  action?: React.ReactNode
  className?: string
  delay?: number
  children: React.ReactNode
}) {
  return (
    <section
      style={{ ['--delay' as string]: `${delay}ms` }}
      className={`dash-rise flex min-w-0 flex-col rounded-2xl bg-card ring-1 ring-black/[0.04] shadow-[0_1px_2px_rgba(16,24,40,0.04)] dark:ring-white/[0.06] ${className}`}
    >
      <div className="flex items-start justify-between gap-4 px-5 pb-3 pt-5">
        <div className="min-w-0">
          <h2 className="font-semibold text-foreground">{title}</h2>
          {description && <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>}
        </div>
        {action}
        {href && !action && (
          <Link href={href} className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-(--bo-link) hover:underline">
            {linkLabel}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}
      </div>
      <div className="flex-1">{children}</div>
    </section>
  )
}

export function QuickActions({ actions }: { actions: { href: string; label: string }[] }) {
  return (
    <Panel title="Aksi cepat">
      <ul className="space-y-2.5 p-5">
        {actions.map((a) => (
          <li key={a.href}>
            <Link
              href={a.href}
              className="flex items-center gap-2.5 rounded-lg border border-border px-4 py-3 text-sm font-medium text-foreground transition-colors hover:border-primary hover:bg-accent"
            >
              <Plus className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
              {a.label}
            </Link>
          </li>
        ))}
      </ul>
    </Panel>
  )
}

export function EmptyRow({ children }: { children: React.ReactNode }) {
  return <p className="px-5 py-12 text-center text-sm text-muted-foreground">{children}</p>
}

/** Status bayar per undangan: Gratis / Menunggu pembayaran / Lunas */
export function PaymentBadge({ price, paidAt, features }: { price: number; paidAt: string | Date | null; features: ChosenFeature[] }) {
  const total = price + features.reduce((sum, f) => sum + f.price, 0)
  const { due } = billOf({ price, paidAt, features })
  if (total <= 0) {
    return <span className="inline-block rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">Gratis</span>
  }
  if (due <= 0) {
    return (
      <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300">
        Lunas {formatPrice(total)}
      </span>
    )
  }
  return (
    <span className="inline-block rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-900 dark:bg-amber-500/15 dark:text-amber-300">
      {paidAt || price <= 0 ? 'Fitur tambahan belum dibayar' : 'Menunggu pembayaran'} {formatPrice(due)}
    </span>
  )
}

import Link from 'next/link'
import { ArrowRight, Plus, type LucideIcon } from 'lucide-react'

export function PageHeader({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  )
}

export function StatTile({ label, value, icon: Icon, note }: { label: string; value: string | number; icon: LucideIcon; note?: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-muted-foreground">{label}</p>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
          <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-2 text-3xl font-bold tabular-nums tracking-tight text-foreground">{value}</p>
      {note && <p className="mt-1 text-xs font-medium text-[#A6720F] dark:text-[#E2B21C]">{note}</p>}
    </div>
  )
}

export function Panel({
  title,
  href,
  linkLabel = 'Semua',
  className = '',
  children,
}: {
  title: string
  href?: string
  linkLabel?: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <section className={`flex flex-col rounded-xl border border-border bg-card ${className}`}>
      <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4">
        <h2 className="font-semibold text-foreground">{title}</h2>
        {href && (
          <Link href={href} className="inline-flex items-center gap-1 text-sm font-semibold text-[#A6720F] hover:underline dark:text-[#E2B21C]">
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
export function PaymentBadge({ price, paidAt }: { price: number; paidAt: string | Date | null }) {
  if (price <= 0) {
    return <span className="inline-block rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">Gratis</span>
  }
  const amount = `Rp ${price.toLocaleString('id-ID')}`
  if (paidAt) {
    return (
      <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300">
        Lunas {amount}
      </span>
    )
  }
  return (
    <span className="inline-block rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-900 dark:bg-amber-500/15 dark:text-amber-300">
      Menunggu pembayaran {amount}
    </span>
  )
}

'use client'
import { ShieldCheck, Store } from 'lucide-react'
import { cn } from '@/lib/utils'
import { AREA_COOKIE, type AdminArea } from '@/lib/admin-area'

const AREAS = [
  { key: 'admin', label: 'Admin', href: '/admin', icon: ShieldCheck },
  { key: 'toko', label: 'Toko', href: '/dashboard', icon: Store },
] as const

/** Super Admin berpindah antara dashboard Admin dan dashboard toko AA Printech. */
export function AreaSwitch({ area }: { area: AdminArea }) {
  return (
    <nav aria-label="Pindah tampilan" className="flex h-9 items-center gap-0.5 rounded-lg bg-muted p-0.5 ring-1 ring-border">
      {AREAS.map(({ key, label, href, icon: Icon }) => (
        // Tautan biasa, bukan <Link>: cookie harus terpasang sebelum proxy memeriksa halamannya
        <a
          key={key}
          href={href}
          onClick={() => { document.cookie = `${AREA_COOKIE}=${key}; path=/; samesite=lax` }}
          aria-current={key === area ? 'true' : undefined}
          className={cn(
            'inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-xs font-semibold transition-colors sm:px-3 sm:text-sm',
            key === area ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
          )}
        >
          <Icon className="hidden size-4 sm:block" aria-hidden="true" />
          {label}
        </a>
      ))}
    </nav>
  )
}

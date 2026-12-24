'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { signOut } from 'next-auth/react'
import { useTheme } from 'next-themes'
import { ChevronDown, KeyRound, LogOut, Moon, Settings, Sun, type LucideIcon } from 'lucide-react'
import { SidebarTrigger } from '@/components/ui/sidebar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import type { AdminArea } from '@/lib/admin-area'
import { AreaSwitch } from './AreaSwitch'
import { ChangePasswordDialog } from './ChangePasswordDialog'

export type TopbarStatus = { label: string; tone: 'ok' | 'warning' | 'neutral'; href?: string }
export type TopbarAction = { label: string; href: string; icon?: LucideIcon; newTab?: boolean }

const TZ = 'Asia/Jakarta'

/** Jam & tanggal WIB. Dirender setelah mount agar tidak beda antara server dan browser. */
function Clock({ dateClass }: { dateClass: string }) {
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sinkron dengan jam sistem
    setNow(new Date())
    const id = setInterval(() => setNow(new Date()), 15_000)
    return () => clearInterval(id)
  }, [])

  if (!now) return <div className="h-6 w-48 animate-pulse rounded-md bg-muted" aria-hidden />

  const time = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: TZ }).format(now)
  const date = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: TZ }).format(now)

  return (
    <div className="flex min-w-0 items-baseline gap-2.5">
      <span className="text-xl font-semibold tabular-nums tracking-tight text-foreground">{time.replace('.', ':')}</span>
      <span className={cn('hidden truncate text-sm text-muted-foreground', dateClass)}>{date}</span>
    </div>
  )
}

const toneClass: Record<TopbarStatus['tone'], { pill: string; dot: string }> = {
  ok: { pill: 'bg-emerald-50 text-emerald-800 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/20', dot: 'bg-emerald-500' },
  warning: { pill: 'bg-amber-50 text-amber-900 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/20', dot: 'bg-amber-500' },
  neutral: { pill: 'bg-muted text-muted-foreground ring-border', dot: 'bg-muted-foreground' },
}

export function BackofficeTopbar({
  status,
  action,
  userName,
  userEmail,
  settingsHref,
  area,
}: {
  status?: TopbarStatus
  action?: TopbarAction
  userName?: string
  userEmail?: string
  settingsHref?: string
  /** Hanya untuk Super Admin: tampilan yang sedang dibuka */
  area?: AdminArea
}) {
  const { resolvedTheme, setTheme } = useTheme()
  const [passwordOpen, setPasswordOpen] = useState(false)
  const initial = (userName ?? 'A').trim().charAt(0).toUpperCase()
  const ActionIcon = action?.icon

  const statusPill = status && (
    <span className={cn('inline-flex h-8 items-center gap-2 rounded-full px-3 text-xs font-medium ring-1', toneClass[status.tone].pill)}>
      <span className={cn('size-1.5 rounded-full', toneClass[status.tone].dot)} />
      {status.label}
    </span>
  )

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-3 border-b border-border bg-card/85 px-4 backdrop-blur-md supports-[backdrop-filter]:bg-card/70 lg:px-6">
      <SidebarTrigger className="-ml-1 text-muted-foreground hover:text-foreground md:hidden" />
      {/* Tombol Admin/Toko dan pil status memakan tempat, jadi tanggal baru muncul di layar yang cukup lebar */}
      <Clock dateClass={!area ? 'sm:inline' : status ? '2xl:inline' : 'xl:inline'} />

      <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
        {area && <AreaSwitch area={area} />}

        {status && (
          <div className="hidden xl:block">
            {status.href ? <Link href={status.href} className="transition-opacity hover:opacity-80">{statusPill}</Link> : statusPill}
          </div>
        )}

        {action && (
          <Link
            href={action.href}
            {...(action.newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            className="hidden h-9 items-center gap-2 rounded-lg bg-primary px-3.5 text-sm font-semibold text-primary-foreground shadow-sm shadow-primary/25 transition-[filter] hover:brightness-105 sm:inline-flex"
          >
            {ActionIcon && <ActionIcon className="size-4" />}
            {action.label}
          </Link>
        )}

        <button
          type="button"
          onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
          aria-label="Ganti tema terang/gelap"
          className="relative inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground ring-1 ring-border transition-colors hover:bg-muted hover:text-foreground"
        >
          <Sun className="size-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute size-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
        </button>

        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-2.5 rounded-xl py-1 pl-1 pr-2 ring-1 ring-border transition-colors hover:bg-muted data-popup-open:bg-muted">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
              {initial}
            </span>
            <span className="hidden min-w-0 text-left md:block">
              <span className="block max-w-40 truncate text-sm font-semibold leading-tight text-foreground">{userName ?? 'Pengguna'}</span>
              {userEmail && <span className="block max-w-40 truncate text-xs leading-tight text-muted-foreground">{userEmail}</span>}
            </span>
            <ChevronDown className="hidden size-3.5 text-muted-foreground md:block" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <div className="px-2 py-1.5 md:hidden">
              <p className="truncate text-sm font-semibold">{userName ?? 'Pengguna'}</p>
              {userEmail && <p className="truncate text-xs text-muted-foreground">{userEmail}</p>}
            </div>
            <DropdownMenuSeparator className="md:hidden" />
            {settingsHref && (
              <DropdownMenuItem render={<Link href={settingsHref} />}>
                <Settings />
                Pengaturan
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onClick={() => setPasswordOpen(true)}>
              <KeyRound />
              Ubah password
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => signOut({ callbackUrl: '/login' })}>
              <LogOut />
              Keluar
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <ChangePasswordDialog open={passwordOpen} onOpenChange={setPasswordOpen} />
      </div>
    </header>
  )
}

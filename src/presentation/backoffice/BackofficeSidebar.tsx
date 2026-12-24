'use client'
import Link from 'next/link'
import { useBranding } from '@/presentation/components/BrandingProvider'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'
import { ChevronLeft, ChevronRight, LogOut, type LucideIcon } from 'lucide-react'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from '@/components/ui/sidebar'
import { cn } from '@/lib/utils'
import type { WhatsappContact } from '@/lib/contacts.shared'
import { SidebarContacts } from './SidebarContacts'

export type NavGroup = {
  /** Tanpa label: item tampil paling atas tanpa judul grup */
  label?: string
  items: { href: string; label: string; icon: LucideIcon; /** Angka di kanan menu; 0 = tidak tampil */ count?: number }[]
}

interface Props {
  groups: NavGroup[]
  /** Halaman utama area ini, hanya aktif bila path sama persis */
  rootHref: string
  badge: string
  /** Kartu ringkas di bawah menu (mis. status pembayaran). Disembunyikan saat sidebar diciutkan. */
  statusCard?: React.ReactNode
  /** Kalimat pendek di kaki sidebar */
  footerNote?: string
  /** Tombol WhatsApp admin di bawah kalimat kaki sidebar */
  contacts?: WhatsappContact[]
}

const itemClass = cn(
  // Baris menu selebar sidebar, seperti referensi cms-display
  'relative h-10 rounded-none px-6 text-[13.5px] font-medium text-sidebar-foreground/75 transition-colors',
  'hover:bg-transparent hover:text-sidebar-accent-foreground',
  // Aktif: gradasi aksen yang memudar ke kanan + garis penanda di tepi kiri
  'data-active:bg-transparent data-active:bg-linear-to-r data-active:from-sidebar-accent data-active:to-transparent',
  'data-active:font-semibold data-active:text-(--bo-nav-active) data-active:hover:text-(--bo-nav-active)',
  'data-active:before:absolute data-active:before:left-0 data-active:before:top-1.5 data-active:before:bottom-1.5',
  'data-active:before:w-[3px] data-active:before:rounded-r-full data-active:before:bg-(--bo-nav-active)',
  'group-data-[collapsible=icon]:rounded-lg group-data-[collapsible=icon]:px-2 group-data-[collapsible=icon]:data-active:before:hidden',
)

/**
 * Sidebar gelap untuk area admin & dashboard pengguna.
 * Warna diambil dari token --sidebar-* (cokelat espresso + emas).
 */
export function BackofficeSidebar({ groups, rootHref, badge, statusCard, footerNote, contacts = [] }: Props) {
  const pathname = usePathname()
  const { logoUrl } = useBranding()
  const { state, toggleSidebar, isMobile, setOpenMobile } = useSidebar()
  const collapsed = state === 'collapsed'

  // Hanya item dengan href paling spesifik yang aktif (mis. /admin/templates vs /admin/templates/categories)
  const matches = (href: string) =>
    href === rootHref ? pathname === href : pathname === href || pathname.startsWith(`${href}/`)
  const activeHref = groups
    .flatMap((g) => g.items.map((i) => i.href))
    .filter(matches)
    .sort((a, b) => b.length - a.length)[0]

  const closeOnMobile = () => {
    if (isMobile) setOpenMobile(false)
  }

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarHeader className="h-16 justify-center px-6 group-data-[collapsible=icon]:px-2">
        <div className="flex items-center gap-2 group-data-[collapsible=icon]:justify-center">
          <Link href={rootHref} onClick={closeOnMobile} className="flex min-w-0 items-center gap-2 group-data-[collapsible=icon]:hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logoUrl} alt="AA Printech" className="h-5 w-auto max-w-[140px] object-contain object-left" />
            <span className="shrink-0 rounded-md bg-sidebar-primary/15 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-sidebar-primary ring-1 ring-sidebar-primary/30">
              {badge}
            </span>
          </Link>
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label={collapsed ? 'Lebarkan sidebar' : 'Ciutkan sidebar'}
            className="ml-auto hidden size-7 shrink-0 items-center justify-center rounded-md text-sidebar-foreground/50 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground md:inline-flex group-data-[collapsible=icon]:ml-0"
          >
            {collapsed ? <ChevronRight className="size-4" /> : <ChevronLeft className="size-4" />}
          </button>
        </div>
      </SidebarHeader>

      <SidebarContent className="gap-0 py-3 group-data-[collapsible=icon]:px-2">
        {groups.map((group, idx) => (
          <SidebarGroup key={group.label ?? idx} className="px-0 py-2.5">
            {group.label && (
              <SidebarGroupLabel className="h-7 px-6 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-sidebar-foreground/40">
                {group.label}
              </SidebarGroupLabel>
            )}
            <SidebarMenu className="gap-0">
              {group.items.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    render={<Link href={item.href} onClick={closeOnMobile} />}
                    isActive={item.href === activeHref}
                    tooltip={item.label}
                    className={itemClass}
                  >
                    <item.icon className="size-4" />
                    <span>{item.label}</span>
                    {Boolean(item.count) && <span className="ml-auto rounded-full bg-sidebar-primary px-2 py-0.5 text-[11px] font-bold tabular-nums text-sidebar-primary-foreground group-data-[collapsible=icon]:hidden">{item.count}</span>}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        ))}

        <SidebarGroup className="px-0 pt-0">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                tooltip="Keluar"
                onClick={() => signOut({ callbackUrl: '/login' })}
                className={itemClass}
              >
                <LogOut className="size-4" />
                <span>Keluar</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>

        {/* Ikut ter-scroll agar tidak menutupi menu di layar pendek; mt-auto mendorongnya ke bawah */}
        <div className="mt-auto">
          {(statusCard || footerNote) && (
            <div className="pt-4 group-data-[collapsible=icon]:hidden">
              {statusCard && <div className="px-5 pb-5">{statusCard}</div>}
              {footerNote && (
                <div className={cn('border-t border-sidebar-border px-6 pt-4', contacts.length ? 'pb-3' : 'pb-5')}>
                  <p className="text-xs font-semibold text-sidebar-accent-foreground">AA Printech</p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-sidebar-foreground/50">{footerNote}</p>
                </div>
              )}
            </div>
          )}
          <SidebarContacts contacts={contacts} />
        </div>
      </SidebarContent>

      <SidebarRail />
    </Sidebar>
  )
}

/** Kartu status di kaki sidebar — angka besar, keterangan, dan satu tombol aksi. */
export function SidebarStatusCard({
  title,
  value,
  total,
  unit,
  note,
  tone = 'default',
  actionHref,
  actionLabel,
}: {
  title: string
  value: number | string
  total?: number | string
  unit: string
  note?: string
  tone?: 'default' | 'warning'
  actionHref?: string
  actionLabel?: string
}) {
  return (
    <div className="rounded-2xl bg-(--bo-side-card) p-4">
      <p className="text-xs font-semibold text-sidebar-accent-foreground">{title}</p>
      <p className="mt-2 flex items-baseline gap-1">
        <span className="text-2xl font-bold tabular-nums text-sidebar-accent-foreground">{value}</span>
        <span className="text-xs text-sidebar-foreground/60">
          {total !== undefined && <>/ {total} </>}
          {unit}
        </span>
      </p>
      {note && (
        <p className={cn('mt-1 text-[11px]', tone === 'warning' ? 'text-(--bo-side-warn)' : 'text-sidebar-foreground/70')}>{note}</p>
      )}
      {actionHref && actionLabel && (
        <Link
          href={actionHref}
          className="mt-3 flex h-9 items-center justify-center rounded-lg bg-sidebar-primary text-xs font-semibold text-sidebar-primary-foreground shadow-sm transition-[filter] hover:brightness-110"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  )
}

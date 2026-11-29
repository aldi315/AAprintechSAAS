'use client'
import Link from 'next/link'
import { useBranding } from '@/presentation/components/BrandingProvider'
import { usePathname } from 'next/navigation'
import { useTheme } from 'next-themes'
import { signOut } from 'next-auth/react'
import { ChevronLeft, ChevronRight, ExternalLink, LogOut, Moon, Sun, type LucideIcon } from 'lucide-react'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from '@/components/ui/sidebar'

export type NavGroup = {
  /** Tanpa label: item tampil paling atas tanpa judul grup */
  label?: string
  items: { href: string; label: string; icon: LucideIcon }[]
}

interface Props {
  groups: NavGroup[]
  /** Halaman utama area ini, hanya aktif bila path sama persis */
  rootHref: string
  badge: string
  userName?: string
  userEmail?: string
  subtitle?: string
}

/**
 * Sidebar gelap untuk area admin & dashboard pengguna.
 * Warna diambil dari token --sidebar-* (cokelat espresso + emas).
 */
export function BackofficeSidebar({ groups, rootHref, badge, userName, userEmail, subtitle }: Props) {
  const pathname = usePathname()
  const { logoUrl } = useBranding()
  const { setTheme, theme } = useTheme()
  const { state, toggleSidebar } = useSidebar()
  const collapsed = state === 'collapsed'

  // Hanya item dengan href paling spesifik yang aktif (mis. /admin/templates vs /admin/templates/categories)
  const matches = (href: string) =>
    href === rootHref ? pathname === href : pathname === href || pathname.startsWith(`${href}/`)
  const activeHref = groups
    .flatMap((g) => g.items.map((i) => i.href))
    .filter(matches)
    .sort((a, b) => b.length - a.length)[0]
  const isActive = (href: string) => href === activeHref

  return (
    <Sidebar collapsible="icon" className="border-r-0">
      <SidebarHeader className="border-b border-sidebar-border px-4 py-5 group-data-[collapsible=icon]:px-2">
        <div className="flex items-center gap-2 group-data-[collapsible=icon]:justify-center">
          <Link href={rootHref} className="flex min-w-0 items-center gap-2 group-data-[collapsible=icon]:hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logoUrl} alt="AA Printech" className="h-5 w-auto max-w-[150px] object-contain object-left" />
            <span className="shrink-0 rounded bg-sidebar-primary px-1.5 py-0.5 text-[10px] font-bold text-sidebar-primary-foreground">
              {badge}
            </span>
          </Link>
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label={collapsed ? 'Lebarkan sidebar' : 'Ciutkan sidebar'}
            className="ml-auto hidden h-7 w-7 shrink-0 items-center justify-center rounded-md text-sidebar-foreground/60 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground lg:inline-flex group-data-[collapsible=icon]:ml-0"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>
      </SidebarHeader>

      <SidebarContent className="gap-0 py-2">
        {groups.map((group, idx) => (
          <SidebarGroup key={group.label ?? idx} className="py-1.5">
            {group.label && (
              <SidebarGroupLabel className="text-[11px] font-semibold uppercase tracking-wider text-sidebar-foreground/45">
                {group.label}
              </SidebarGroupLabel>
            )}
            <SidebarMenu className="gap-0.5">
              {group.items.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    render={<Link href={item.href} />}
                    isActive={isActive(item.href)}
                    tooltip={item.label}
                    className="h-9 rounded-lg text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground data-active:bg-sidebar-primary data-active:font-semibold data-active:text-sidebar-primary-foreground data-active:hover:bg-sidebar-primary data-active:hover:text-sidebar-primary-foreground"
                  >
                    <item.icon />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="gap-3 border-t border-sidebar-border p-3">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-2 rounded-md px-2 py-1 text-xs font-medium text-sidebar-foreground/70 hover:text-sidebar-accent-foreground group-data-[collapsible=icon]:justify-center"
        >
          <ExternalLink className="h-3.5 w-3.5 shrink-0" />
          <span className="group-data-[collapsible=icon]:hidden">Lihat website</span>
        </Link>

        <div className="flex items-center gap-2.5 group-data-[collapsible=icon]:flex-col">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sidebar-primary text-sm font-bold text-sidebar-primary-foreground">
            {(userName ?? 'A').charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
            <p className="truncate text-sm font-semibold text-sidebar-accent-foreground">{userName ?? 'Pengguna'}</p>
            <p className="truncate text-xs text-sidebar-foreground/60">{subtitle ?? userEmail}</p>
          </div>
          <button
            type="button"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label="Ganti tema terang/gelap"
            className="relative inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-sidebar-foreground/60 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          >
            <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          </button>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: '/login' })}
            aria-label="Keluar"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-sidebar-foreground/60 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}

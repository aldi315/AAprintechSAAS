'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTheme } from 'next-themes'
import {
  LayoutDashboard, Heart, Users, ClipboardCheck,
  Image as ImageIcon, Palette, Settings, Globe, CreditCard,
  ChevronLeft, ChevronRight, LogOut, Sun, Moon,
} from 'lucide-react'
import {
  Sidebar as ShadcnSidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  SidebarRail,
  useSidebar,
} from '@/components/ui/sidebar'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { signOut } from 'next-auth/react'

interface SidebarProps {
  resellerName?: string
  roleLabel?: string
  userName?: string
  userEmail?: string
}

const menuGroups = [
  {
    label: 'Undangan',
    items: [
      { href: '/dashboard', label: 'Ringkasan', icon: LayoutDashboard },
      { href: '/dashboard/weddings', label: 'Undangan', icon: Heart },
      { href: '/dashboard/guests', label: 'Tamu', icon: Users },
      { href: '/dashboard/rsvp', label: 'RSVP', icon: ClipboardCheck },
      { href: '/dashboard/media', label: 'Media', icon: ImageIcon },
      { href: '/dashboard/templates', label: 'Template', icon: Palette },
    ],
  },
  {
    label: 'Akun',
    items: [
      { href: '/dashboard/domain', label: 'Domain', icon: Globe },
      { href: '/billing', label: 'Langganan', icon: CreditCard },
      { href: '/dashboard/settings', label: 'Pengaturan', icon: Settings },
    ],
  },
]

export function Sidebar({ resellerName, roleLabel, userName, userEmail }: SidebarProps) {
  const pathname = usePathname()
  const { setTheme, theme } = useTheme()
  const { state, toggleSidebar } = useSidebar()

  return (
    <ShadcnSidebar variant="inset" collapsible="icon" className="border-r border-border bg-sidebar relative">
      <button
        type="button"
        onClick={toggleSidebar}
        aria-label={state === 'expanded' ? 'Ciutkan sidebar' : 'Lebarkan sidebar'}
        className="absolute top-6 -right-3 z-50 hidden h-6 w-6 items-center justify-center rounded-full border border-input bg-background text-muted-foreground hover:text-foreground lg:flex"
      >
        {state === 'expanded' ? <ChevronLeft className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
      </button>

      <SidebarHeader className="border-b border-border p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
            {(resellerName ?? 'A').charAt(0).toUpperCase()}
          </div>
          <div className="overflow-hidden">
            <p className="truncate text-sm font-semibold leading-tight text-foreground">{resellerName ?? 'AA Printech'}</p>
            <p className="text-xs text-muted-foreground">{roleLabel ?? 'Dashboard'}</p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        {menuGroups.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
            <SidebarMenu>
              {group.items.map((item) => {
                const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href))
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      render={<Link href={item.href} />}
                      isActive={isActive}
                      tooltip={item.label}
                      className="text-muted-foreground transition-colors hover:text-sidebar-accent-foreground data-[active=true]:bg-primary data-[active=true]:font-semibold data-[active=true]:text-primary-foreground"
                    >
                      <item.icon />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="border-t border-border p-4">
        <div className="flex items-center gap-2">
          <Avatar className="h-8 w-8 shrink-0 rounded-lg">
            <AvatarFallback className="rounded-lg bg-primary text-xs font-bold text-primary-foreground">
              {(userName ?? 'U').charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-foreground">{userName ?? 'User'}</p>
            <p className="truncate text-xs text-muted-foreground">{userEmail}</p>
          </div>
          <button
            type="button"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="relative inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Ganti tema terang/gelap"
          >
            <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          </button>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: '/login' })}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
            aria-label="Keluar"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </SidebarFooter>
      <SidebarRail />
    </ShadcnSidebar>
  )
}

'use client'
import {
  LayoutDashboard, Heart, Users, ClipboardCheck,
  Image as ImageIcon, Palette, Settings, Globe, CreditCard,
} from 'lucide-react'
import { BackofficeSidebar, type NavGroup } from '@/presentation/backoffice/BackofficeSidebar'

interface SidebarProps {
  resellerName?: string
  roleLabel?: string
  userName?: string
  userEmail?: string
}

const menuGroups: NavGroup[] = [
  {
    items: [{ href: '/dashboard', label: 'Ringkasan', icon: LayoutDashboard }],
  },
  {
    label: 'Undangan',
    items: [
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
  return (
    <BackofficeSidebar
      groups={menuGroups}
      rootHref="/dashboard"
      badge={(roleLabel ?? 'User').toUpperCase()}
      userName={userName}
      userEmail={userEmail}
      subtitle={resellerName}
    />
  )
}

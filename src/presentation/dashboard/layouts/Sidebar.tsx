'use client'
import {
  LayoutDashboard, Heart, Users, ClipboardCheck, Contact,
  Image as ImageIcon, Palette, Settings, Globe,
} from 'lucide-react'
import { BackofficeSidebar, type NavGroup } from '@/presentation/backoffice/BackofficeSidebar'

interface SidebarProps {
  resellerName?: string
  role?: string
  roleLabel?: string
  userName?: string
  userEmail?: string
}

/** Menu dashboard berbeda per peran: reseller mengelola pelanggan & bisnis, pelanggan hanya undangannya. */
function menuFor(role?: string): NavGroup[] {
  const isCustomer = role === 'MEMBER'
  return [
    {
      items: [{ href: '/dashboard', label: 'Ringkasan', icon: LayoutDashboard }],
    },
    {
      label: 'Undangan',
      items: [
        ...(isCustomer ? [] : [{ href: '/dashboard/customers', label: 'Pelanggan', icon: Contact }]),
        { href: '/dashboard/weddings', label: 'Undangan', icon: Heart },
        { href: '/dashboard/guests', label: 'Tamu', icon: Users },
        { href: '/dashboard/rsvp', label: 'RSVP', icon: ClipboardCheck },
        { href: '/dashboard/media', label: 'Media', icon: ImageIcon },
        { href: '/dashboard/templates', label: 'Template', icon: Palette },
      ],
    },
    ...(isCustomer
      ? []
      : [
          {
            label: 'Bisnis',
            items: [
              { href: '/dashboard/domain', label: 'Domain', icon: Globe },
              { href: '/dashboard/settings', label: 'Pengaturan', icon: Settings },
            ],
          },
        ]),
  ]
}

export function Sidebar({ resellerName, role, roleLabel, userName, userEmail }: SidebarProps) {
  const isCustomer = role === 'MEMBER'
  return (
    <BackofficeSidebar
      groups={menuFor(role)}
      rootHref="/dashboard"
      badge={(roleLabel ?? 'User').toUpperCase()}
      userName={userName}
      userEmail={userEmail}
      // Pelanggan tidak perlu melihat nama tenant (AA Printech / reseller) di bawah namanya
      subtitle={isCustomer ? userEmail : resellerName}
    />
  )
}

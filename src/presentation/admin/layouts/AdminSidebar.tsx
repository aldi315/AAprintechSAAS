'use client'
import {
  LayoutDashboard, Building2, Palette, Image as ImageIcon,
  CreditCard, Activity, Settings, Heart, Users, Tags,
} from 'lucide-react'
import { BackofficeSidebar, type NavGroup } from '@/presentation/backoffice/BackofficeSidebar'

interface AdminSidebarProps {
  userName?: string
  userEmail?: string
}

const menuGroups: NavGroup[] = [
  {
    items: [{ href: '/admin', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    label: 'Kelola',
    items: [
      { href: '/admin/resellers', label: 'Pelanggan', icon: Building2 },
      { href: '/admin/invitations', label: 'Undangan', icon: Heart },
      { href: '/admin/templates', label: 'Template', icon: Palette },
      { href: '/admin/templates/categories', label: 'Kategori Template', icon: Tags },
      { href: '/admin/media', label: 'Media', icon: ImageIcon },
    ],
  },
  {
    label: 'Keuangan',
    items: [{ href: '/admin/revenue', label: 'Pendapatan', icon: CreditCard }],
  },
  {
    label: 'Lainnya',
    items: [
      { href: '/admin/activity', label: 'Log Aktivitas', icon: Activity },
      { href: '/admin/users', label: 'Pengguna', icon: Users },
      { href: '/admin/settings', label: 'Pengaturan', icon: Settings },
    ],
  },
]

export function AdminSidebar({ userName, userEmail }: AdminSidebarProps) {
  return (
    <BackofficeSidebar
      groups={menuGroups}
      rootHref="/admin"
      badge="ADMIN"
      userName={userName ?? 'Administrator'}
      userEmail={userEmail}
    />
  )
}

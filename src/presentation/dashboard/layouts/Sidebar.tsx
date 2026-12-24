'use client'
import {
  LayoutDashboard, Heart, Users, ClipboardCheck, ClipboardList, Contact,
  Image as ImageIcon, Palette, ScanLine, Settings, Wallet,
} from 'lucide-react'
import { BackofficeSidebar, type NavGroup } from '@/presentation/backoffice/BackofficeSidebar'
import type { WhatsappContact } from '@/lib/contacts.shared'

interface SidebarProps {
  role?: string
  roleLabel?: string
  contacts?: WhatsappContact[]
  /** Pesanan toko yang belum dibuatkan undangan */
  newOrders?: number
}

/** Menu dashboard berbeda per peran: reseller mengelola pelanggan & bisnis, pelanggan hanya undangannya. */
function menuFor(role?: string, newOrders = 0): NavGroup[] {
  const isCustomer = role === 'MEMBER'
  return [
    {
      label: 'Kelola',
      items: [
        { href: '/dashboard', label: 'Ringkasan', icon: LayoutDashboard },
        ...(role === 'RESELLER' ? [{ href: '/dashboard/orders', label: 'Pesanan', icon: ClipboardList, count: newOrders }] : []),
        ...(isCustomer ? [] : [{ href: '/dashboard/customers', label: 'Pelanggan', icon: Contact }]),
        { href: '/dashboard/weddings', label: 'Undangan', icon: Heart },
        { href: '/dashboard/guests', label: 'Tamu', icon: Users },
        { href: '/dashboard/rsvp', label: 'RSVP', icon: ClipboardCheck },
        { href: '/dashboard/checkin', label: 'Buku Tamu', icon: ScanLine },
        { href: '/dashboard/media', label: 'Media', icon: ImageIcon },
        { href: '/dashboard/templates', label: 'Template', icon: Palette },
      ],
    },
    ...(isCustomer
      ? []
      : [
          {
            label: 'Akun',
            items: [
              ...(role === 'RESELLER' ? [{ href: '/dashboard/saldo', label: 'Saldo Komisi', icon: Wallet }] : []),
              { href: '/dashboard/settings', label: 'Pengaturan', icon: Settings },
            ],
          },
        ]),
  ]
}

export function Sidebar({ role, roleLabel, contacts, newOrders }: SidebarProps) {
  return (
    <BackofficeSidebar
      groups={menuFor(role, newOrders)}
      rootHref="/dashboard"
      badge={(roleLabel ?? 'User').toUpperCase()}
      footerNote="Buat undangan digital, kirim ke tamu, dan pantau RSVP dari satu dashboard."
      contacts={contacts}
    />
  )
}

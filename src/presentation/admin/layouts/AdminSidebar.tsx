'use client'
import {
  LayoutDashboard, Building2, Palette, Image as ImageIcon,
  ClipboardList, CreditCard, Activity, Settings, Heart, Users, Tags, Wallet, BookOpen, Film, Sparkles,
} from 'lucide-react'
import { BackofficeSidebar, SidebarStatusCard, type NavGroup } from '@/presentation/backoffice/BackofficeSidebar'

const menuGroups = (newOrders: number, newPayouts: number): NavGroup[] => [
  {
    label: 'Kelola',
    items: [
      { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
      { href: '/admin/resellers', label: 'Reseller', icon: Building2 },
      { href: '/admin/orders', label: 'Pesanan', icon: ClipboardList, count: newOrders },
      { href: '/admin/invitations', label: 'Undangan', icon: Heart },
      { href: '/admin/templates', label: 'Template', icon: Palette },
      { href: '/admin/templates/categories', label: 'Kategori Template', icon: Tags },
      { href: '/admin/print-designs', label: 'Undangan Cetak', icon: BookOpen },
      { href: '/admin/video-designs', label: 'Undangan Video', icon: Film },
      { href: '/admin/filters', label: 'Filter Selfie', icon: Sparkles },
      { href: '/admin/media', label: 'Media', icon: ImageIcon },
      { href: '/admin/revenue', label: 'Pendapatan', icon: CreditCard },
      { href: '/admin/payouts', label: 'Pencairan Reseller', icon: Wallet, count: newPayouts },
      { href: '/admin/activity', label: 'Log Aktivitas', icon: Activity },
    ],
  },
  {
    label: 'Akun',
    items: [
      { href: '/admin/users', label: 'Pengguna', icon: Users },
      { href: '/admin/settings', label: 'Pengaturan', icon: Settings },
    ],
  },
]

export interface PaymentSummary {
  paidCount: number
  paidTotal: number
  unpaidCount: number
  proofCount?: number
}

export function AdminSidebar({ payments, newOrders, newPayouts }: { payments: PaymentSummary; newOrders: number; newPayouts: number }) {
  const totalPaidInvitations = payments.paidCount + payments.unpaidCount
  return (
    <BackofficeSidebar
      groups={menuGroups(newOrders, newPayouts)}
      rootHref="/admin"
      badge="ADMIN"
      footerNote="Kelola undangan digital, reseller, dan pelanggan dalam satu tempat."
      statusCard={
        <SidebarStatusCard
          title="Status pembayaran"
          value={payments.paidCount}
          total={totalPaidInvitations}
          unit="undangan lunas"
          note={payments.unpaidCount > 0 ? `${payments.unpaidCount} menunggu konfirmasi` : 'Semua pembayaran beres'}
          tone={payments.unpaidCount > 0 ? 'warning' : 'default'}
          actionHref="/admin/invitations"
          actionLabel="Konfirmasi pembayaran"
        />
      }
    />
  )
}

'use client'
import { Plus } from 'lucide-react'
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar'
import { BackofficeTopbar } from '@/presentation/backoffice/BackofficeTopbar'
import { Sidebar as DashboardSidebar } from './Sidebar'
import type { WhatsappContact } from '@/lib/contacts.shared'

interface DashboardLayoutProps {
  children: React.ReactNode
  userName?: string
  userEmail?: string
  resellerName?: string
  role?: string
  roleLabel?: string
  contacts?: WhatsappContact[]
  newOrders?: number
}

export function DashboardLayout({ children, userName, userEmail, resellerName, role, roleLabel, contacts, newOrders }: DashboardLayoutProps) {
  const isCustomer = role === 'MEMBER'
  return (
    <SidebarProvider>
      <DashboardSidebar role={role} roleLabel={roleLabel} contacts={contacts} newOrders={newOrders} />

      <SidebarInset className="min-w-0 bg-background">
        <BackofficeTopbar
          userName={userName}
          // Pelanggan tidak perlu melihat nama tenant (AA Printech / reseller) di bawah namanya
          userEmail={isCustomer ? userEmail : (resellerName ?? userEmail)}
          area={role === 'SUPER_ADMIN' ? 'toko' : undefined}
          settingsHref={isCustomer ? undefined : '/dashboard/settings'}
          action={{ label: 'Buat undangan', href: '/dashboard/weddings/new', icon: Plus }}
        />
        <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-6 px-4 pb-10 pt-6 lg:px-6">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

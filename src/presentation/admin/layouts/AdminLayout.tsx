'use client'
import { Globe } from 'lucide-react'
import { usePathname } from 'next/navigation'
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar'
import { BackofficeTopbar } from '@/presentation/backoffice/BackofficeTopbar'
import { AdminSidebar, type PaymentSummary } from './AdminSidebar'

interface AdminLayoutProps {
  children: React.ReactNode
  userName?: string
  userEmail?: string
  payments: PaymentSummary
  newOrders: number
  newPayouts: number
}

export function AdminLayout({ children, userName, userEmail, payments, newOrders, newPayouts }: AdminLayoutProps) {
  const pathname = usePathname()

  // Editor template memakai layar penuh tanpa sidebar
  if (pathname.includes('/design')) {
    return <>{children}</>
  }

  return (
    <SidebarProvider>
      <AdminSidebar payments={payments} newOrders={newOrders} newPayouts={newPayouts} />
      <SidebarInset className="min-w-0 bg-background">
        <BackofficeTopbar
          userName={userName ?? 'Administrator'}
          userEmail={userEmail}
          settingsHref="/admin/settings"
          area="admin"
          status={
            payments.proofCount
              ? { label: `${payments.proofCount} bukti bayar perlu dicek`, tone: 'warning', href: '/admin/invitations?pay=proof' }
              : payments.unpaidCount > 0
                ? { label: `${payments.unpaidCount} undangan menunggu pembayaran`, tone: 'warning', href: '/admin/invitations' }
                : undefined
          }
          action={{ label: 'Lihat website', href: '/', icon: Globe, newTab: true }}
        />
        <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-6 px-4 py-6 lg:px-6">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

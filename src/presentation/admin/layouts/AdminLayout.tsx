'use client'
import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar'
import { AdminSidebar } from './AdminSidebar'
import { usePathname } from 'next/navigation'

interface AdminLayoutProps {
  children: React.ReactNode
  userName?: string
  userEmail?: string
  pageTitle?: string
}

export function AdminLayout({ children, userName, userEmail }: AdminLayoutProps) {
  const pathname = usePathname()

  // Editor template memakai layar penuh tanpa sidebar
  if (pathname.includes('/design')) {
    return <>{children}</>
  }

  return (
    <SidebarProvider>
      <AdminSidebar userName={userName} userEmail={userEmail} />
      <SidebarInset className="bg-background">
        <SidebarTrigger className="fixed left-4 top-4 z-50 rounded-md border bg-card shadow-sm lg:hidden" />
        <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 pb-10 pt-16 lg:px-10 lg:pt-8">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

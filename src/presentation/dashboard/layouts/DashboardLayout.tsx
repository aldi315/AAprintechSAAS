'use client'
import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar'
import { Sidebar as DashboardSidebar } from './Sidebar'
import { TrialBanner } from './TrialBanner'

interface DashboardLayoutProps {
  children: React.ReactNode
  userName?: string
  userEmail?: string
  resellerName?: string
  role?: string
  roleLabel?: string
  trialEndsAt?: string
}

export function DashboardLayout({ children, userName, userEmail, resellerName, role, roleLabel, trialEndsAt }: DashboardLayoutProps) {
  return (
    <SidebarProvider>
      <DashboardSidebar resellerName={resellerName} role={role} roleLabel={roleLabel} userName={userName} userEmail={userEmail} />

      <SidebarInset className="bg-background">
        <SidebarTrigger className="fixed left-4 top-4 z-50 rounded-md border bg-card shadow-sm lg:hidden" />
        {trialEndsAt && <TrialBanner endsAt={trialEndsAt} />}
        <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 pb-10 pt-16 lg:px-10 lg:pt-8">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

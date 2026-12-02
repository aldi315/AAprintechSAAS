import { requireReseller } from '@/lib/reseller-guard'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/infrastructure/auth/authOptions'
import { getAccessState } from '@/core/entities/subscription.entity'
import { DashboardLayout } from '@/presentation/dashboard/layouts/DashboardLayout'
import { BackofficeTheme } from '@/presentation/backoffice/BackofficeTheme'
import { getDashboardTheme } from '@/lib/dashboard-theme'

export default async function DashboardRootLayout({ children }: { children: React.ReactNode }) {
  // requireReseller juga mengalihkan ke /billing bila trial sudah habis
  const ctx = await requireReseller()
  const session = await getServerSession(authOptions)

  const reseller = await (prisma as any).reseller.findFirst({
    where: { id: ctx.resellerId },
    select: { businessName: true, subscriptionStatus: true, trialEndsAt: true },
  })

  const theme = await getDashboardTheme()
  const inTrial = reseller && getAccessState(reseller) === 'TRIAL' && reseller.trialEndsAt

  return (
    <>
      <BackofficeTheme theme={theme} />
      <DashboardLayout
        userName={session?.user?.name ?? undefined}
        userEmail={session?.user?.email ?? undefined}
        resellerName={reseller?.businessName ?? undefined}
        role={ctx.role}
        roleLabel={ctx.role === 'MEMBER' ? 'Pelanggan' : ctx.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Reseller'}
        trialEndsAt={inTrial ? new Date(reseller.trialEndsAt).toISOString() : undefined}
      >
        {children}
      </DashboardLayout>
    </>
  )
}

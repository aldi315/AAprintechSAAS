import { requireReseller } from '@/lib/reseller-guard'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/infrastructure/auth/authOptions'
import { DashboardLayout } from '@/presentation/dashboard/layouts/DashboardLayout'
import { BackofficeTheme } from '@/presentation/backoffice/BackofficeTheme'
import { ContactAdmin } from '@/presentation/components/ContactAdmin'
import { getDashboardTheme } from '@/lib/dashboard-theme'

export default async function DashboardRootLayout({ children }: { children: React.ReactNode }) {
  // requireReseller juga mengalihkan reseller nonaktif ke /billing
  const ctx = await requireReseller()
  const session = await getServerSession(authOptions)

  const reseller = await (prisma as any).reseller.findFirst({
    where: { id: ctx.resellerId },
    select: { businessName: true },
  })

  const theme = await getDashboardTheme()

  return (
    <>
      <BackofficeTheme theme={theme} />
      <DashboardLayout
        userName={session?.user?.name ?? undefined}
        userEmail={session?.user?.email ?? undefined}
        resellerName={reseller?.businessName ?? undefined}
        role={ctx.role}
        roleLabel={ctx.role === 'MEMBER' ? 'Pelanggan' : ctx.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Reseller'}
      >
        {children}
      </DashboardLayout>
      {ctx.role !== 'SUPER_ADMIN' && <ContactAdmin compact />}
    </>
  )
}

import { countNewOrders } from '@/application/queries/order.queries'
import { requireSuperAdmin } from '@/lib/session'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/infrastructure/auth/authOptions'
import { prisma } from '@/lib/prisma'
import { AdminLayout } from '@/presentation/admin/layouts/AdminLayout'
import { BackofficeTheme } from '@/presentation/backoffice/BackofficeTheme'
import { getDashboardTheme } from '@/lib/dashboard-theme'
import { TRANSFER_PROVIDER } from '@/lib/bank-transfer.shared'

export default async function AdminRootLayout({ children }: { children: React.ReactNode }) {
  await requireSuperAdmin()
  const [session, theme, paid, paidFeatures, unpaidCount, proofCount, newOrders, newPayouts] = await Promise.all([
    getServerSession(authOptions),
    getDashboardTheme(),
    prisma.wedding.aggregate({
      where: { deletedAt: null, price: { gt: 0 }, paidAt: { not: null } },
      _count: { _all: true },
      _sum: { price: true },
    }),
    prisma.weddingFeature.aggregate({ where: { paidAt: { not: null }, wedding: { deletedAt: null } }, _sum: { price: true } }),
    prisma.wedding.count({ where: { deletedAt: null, OR: [{ price: { gt: 0 }, paidAt: null }, { features: { some: { paidAt: null } } }] } }),
    prisma.payment.count({ where: { provider: TRANSFER_PROVIDER, status: 'PENDING' } }),
    countNewOrders(null),
    prisma.resellerPayout.count({ where: { status: 'PENDING' } }),
  ])

  return (
    <>
      <BackofficeTheme theme={theme} />
      <AdminLayout
        userName={session?.user?.name ?? undefined}
        userEmail={session?.user?.email ?? undefined}
        payments={{ paidCount: paid._count._all, paidTotal: (paid._sum.price ?? 0) + (paidFeatures._sum.price ?? 0), unpaidCount, proofCount }}
        newOrders={newOrders}
        newPayouts={newPayouts}
      >
        {children}
      </AdminLayout>
    </>
  )
}

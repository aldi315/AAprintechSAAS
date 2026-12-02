import { requireSuperAdmin } from '@/lib/session'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/infrastructure/auth/authOptions'
import { prisma } from '@/lib/prisma'
import { AdminLayout } from '@/presentation/admin/layouts/AdminLayout'
import { BackofficeTheme } from '@/presentation/backoffice/BackofficeTheme'
import { getDashboardTheme } from '@/lib/dashboard-theme'

export default async function AdminRootLayout({ children }: { children: React.ReactNode }) {
  await requireSuperAdmin()
  const [session, theme, paid, unpaidCount] = await Promise.all([
    getServerSession(authOptions),
    getDashboardTheme(),
    (prisma as any).wedding.aggregate({
      where: { deletedAt: null, price: { gt: 0 }, paidAt: { not: null } },
      _count: { _all: true },
      _sum: { price: true },
    }),
    (prisma as any).wedding.count({ where: { deletedAt: null, price: { gt: 0 }, paidAt: null } }),
  ])

  return (
    <>
      <BackofficeTheme theme={theme} />
      <AdminLayout
        userName={session?.user?.name ?? undefined}
        userEmail={session?.user?.email ?? undefined}
        payments={{ paidCount: paid._count._all, paidTotal: paid._sum.price ?? 0, unpaidCount }}
      >
        {children}
      </AdminLayout>
    </>
  )
}

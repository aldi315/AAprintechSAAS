import { getServerSession } from 'next-auth'
import { authOptions } from '@/infrastructure/auth/authOptions'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'
import { AdminSettingsView } from './_components/AdminSettingsView'
import { getDashboardTheme } from '@/lib/dashboard-theme'
import { getBankAccounts } from '@/lib/bank-transfer'
import { getContacts } from '@/lib/contacts'
import { getQris } from '@/lib/qris'
import { getTelegramChat, telegramConfigured } from '@/lib/telegram'
import { getPaymentSwitches } from '@/lib/payment-methods'
import { midtransConfigured } from '@/lib/midtrans'
import { isMaintenanceMode } from '@/lib/maintenance'
import { getFeaturePrices, getResellerPercent } from '@/lib/features'

export default async function AdminSettingsPage() {
  const session = await getServerSession(authOptions)
  if (!session?.user || session.user.role !== 'SUPER_ADMIN') {
    redirect('/admin')
  }

  const user = session.user

  let adminReseller = null
  if (user.resellerId) {
    adminReseller = await prisma.reseller.findUnique({
      where: { id: user.resellerId },
      select: {
        id: true,
        businessName: true,
        slug: true,
        subscriptionStatus: true
      }
    })
  }

  const adminUser = {
    id: user.id,
    name: user.name ?? '',
    email: user.email ?? '',
    role: user.role ?? 'SUPER_ADMIN'
  }

  const [theme, bankAccounts, maintenanceMode, qris, telegramChat, contacts, switches, featurePrices, resellerPercent] = await Promise.all([
    getDashboardTheme(), getBankAccounts(), isMaintenanceMode(), getQris(), getTelegramChat(), getContacts(), getPaymentSwitches(), getFeaturePrices(), getResellerPercent(),
  ])

  return <AdminSettingsView adminReseller={adminReseller} adminUser={adminUser} theme={theme} bankAccounts={bankAccounts} maintenanceMode={maintenanceMode} contacts={contacts} featurePrices={featurePrices} resellerPercent={resellerPercent} qris={qris} paymentMethods={{ ...switches, qris: qris.active, midtransReady: { production: midtransConfigured('production'), sandbox: midtransConfigured('sandbox') }, bankCount: bankAccounts.length }} telegram={{ configured: telegramConfigured(), chat: telegramChat }} />
}

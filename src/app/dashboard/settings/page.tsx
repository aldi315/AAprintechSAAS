import { requireTenantManager } from '@/lib/reseller-guard'
import { prisma } from '@/lib/prisma'
import { getPublicTemplates } from '@/application/queries/catalog.queries'
import { bodyFont } from '@/presentation/components/landing/fonts'
import { storeSerif } from '@/app/[store]/fonts'
import { SettingsForm } from './SettingsForm'

export default async function SettingsPage() {
  const ctx = await requireTenantManager()
  const [tenant, templates] = await Promise.all([
    (prisma as any).reseller.findFirst({
      where: { id: ctx.resellerId },
      select: { id: true, businessName: true, slug: true, settings: true },
    }),
    getPublicTemplates(),
  ])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Pengaturan</h1>
        <p className="text-sm text-muted-foreground mt-1">Kelola profil bisnis dan tampilan Homepage Katalog Anda.</p>
      </div>
      <SettingsForm
        tenant={tenant}
        rootDomain={process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'aaprintech.com'}
        templates={templates}
        fontClassName={`${bodyFont.variable} ${storeSerif.variable} font-(family-name:--font-body)`}
      />
    </div>
  )
}

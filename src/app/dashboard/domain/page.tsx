import { requireTenantManager } from '@/lib/reseller-guard'
import { prisma } from '@/lib/prisma'
import { DomainSettings } from './DomainSettings'

export const metadata = {
  title: 'Domain | AA Printech',
}

export default async function DomainPage() {
  const ctx = await requireTenantManager()
  const tenant = await (prisma as any).reseller.findFirst({
    where: { id: ctx.resellerId },
    select: { slug: true, customDomain: true },
  })

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Domain</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Alamat yang dipakai tamu untuk membuka undangan Anda.
        </p>
      </div>
      <DomainSettings
        slug={tenant?.slug ?? ctx.resellerSlug}
        customDomain={tenant?.customDomain ?? null}
        rootDomain={process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'aaprintech.com'}
      />
    </div>
  )
}

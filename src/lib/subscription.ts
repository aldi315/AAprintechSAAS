/**
 * SHARED LIB — Status reseller (Aktif / Nonaktif)
 */
import { prisma } from '@/lib/prisma'
import { getAccessState, isLocked } from '@/core/entities/subscription.entity'

export async function getTenantSubscription(resellerId: string) {
  const tenant = await (prisma as any).reseller.findFirst({
    where: { id: resellerId },
    select: { subscriptionStatus: true },
  }) as { subscriptionStatus: string } | null

  if (!tenant) return null
  return { ...tenant, state: getAccessState(tenant), locked: isLocked(tenant) }
}

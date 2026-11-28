/**
 * SHARED LIB — Status langganan tenant
 *
 * Status EXPIRED ditulis secara lazy saat tenant pertama kali terdeteksi
 * melewati batas trial, jadi tidak butuh cron job.
 */
import { prisma } from '@/lib/prisma'
import { getAccessState, isLocked } from '@/core/entities/subscription.entity'

export async function getTenantSubscription(resellerId: string) {
  const tenant = await (prisma as any).reseller.findFirst({
    where: { id: resellerId },
    select: { subscriptionStatus: true, trialEndsAt: true },
  }) as { subscriptionStatus: string; trialEndsAt: Date | null } | null

  if (!tenant) return null

  if (tenant.subscriptionStatus === 'TRIAL' && isLocked(tenant)) {
    await (prisma as any).reseller.update({
      where: { id: resellerId },
      data: { subscriptionStatus: 'EXPIRED' },
    })
    tenant.subscriptionStatus = 'EXPIRED'
  }

  return { ...tenant, state: getAccessState(tenant), locked: isLocked(tenant) }
}

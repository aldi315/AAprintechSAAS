'use server'
/**
 * Server Actions — Super Admin mengelola status langganan tenant.
 * Selama belum ada payment gateway, aktivasi dilakukan manual dari sini.
 */
import { revalidatePath } from 'next/cache'
import { requireSuperAdmin } from '@/lib/session'
import { prisma } from '@/lib/prisma'
import { newTrialEndsAt } from '@/core/entities/subscription.entity'

interface ActionResult { success: boolean; error?: string }

async function updateTenant(resellerId: string, data: Record<string, unknown>): Promise<ActionResult> {
  await requireSuperAdmin()
  await (prisma as any).reseller.update({ where: { id: resellerId }, data })
  revalidatePath('/admin/resellers')
  return { success: true }
}

export async function activateTenantAction(resellerId: string) {
  return updateTenant(resellerId, { subscriptionStatus: 'ACTIVE' })
}

export async function extendTrialAction(resellerId: string) {
  return updateTenant(resellerId, { subscriptionStatus: 'TRIAL', trialEndsAt: newTrialEndsAt() })
}

export async function endTrialAction(resellerId: string) {
  return updateTenant(resellerId, { subscriptionStatus: 'EXPIRED', trialEndsAt: new Date() })
}

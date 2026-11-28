/**
 * CORE LAYER — Aturan trial & status langganan tenant (pure, tanpa I/O)
 */

export const TRIAL_DURATION_MS = 24 * 60 * 60 * 1000 // 1 hari

export type AccessState = 'TRIAL' | 'TRIAL_ENDED' | 'ACTIVE' | 'INACTIVE' | 'CANCELLED'

export type TenantSubscription = {
  subscriptionStatus: string
  trialEndsAt: Date | string | null
}

export function newTrialEndsAt(from = new Date()): Date {
  return new Date(from.getTime() + TRIAL_DURATION_MS)
}

export function getAccessState(tenant: TenantSubscription, now = new Date()): AccessState {
  const { subscriptionStatus, trialEndsAt } = tenant
  if (subscriptionStatus === 'EXPIRED') return 'TRIAL_ENDED'
  if (subscriptionStatus === 'TRIAL') {
    if (trialEndsAt && new Date(trialEndsAt).getTime() <= now.getTime()) return 'TRIAL_ENDED'
    return 'TRIAL'
  }
  return subscriptionStatus as AccessState
}

/** Tenant yang trial-nya habis tidak boleh memakai dashboard. */
export function isLocked(tenant: TenantSubscription, now = new Date()): boolean {
  return getAccessState(tenant, now) === 'TRIAL_ENDED'
}

/**
 * CORE LAYER — Status reseller (pure, tanpa I/O)
 *
 * Reseller tidak punya masa trial: statusnya hanya Aktif atau Nonaktif, diatur Super Admin.
 * Nilai lama di database (TRIAL/EXPIRED/CANCELLED) dianggap Nonaktif.
 */

export type AccessState = 'ACTIVE' | 'INACTIVE'

export type TenantSubscription = {
  subscriptionStatus: string
}

export function getAccessState(tenant: TenantSubscription): AccessState {
  return tenant.subscriptionStatus === 'ACTIVE' ? 'ACTIVE' : 'INACTIVE'
}

/** Reseller nonaktif tidak boleh memakai dashboard, dan Homepage Katalog-nya disembunyikan. */
export function isLocked(tenant: TenantSubscription): boolean {
  return getAccessState(tenant) !== 'ACTIVE'
}

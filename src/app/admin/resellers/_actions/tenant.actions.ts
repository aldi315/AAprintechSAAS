'use server'
/**
 * Server Actions — Super Admin mengatur status reseller (Aktif / Nonaktif).
 */
import { revalidatePath } from 'next/cache'
import { requireSuperAdmin } from '@/lib/session'
import { prisma } from '@/lib/prisma'

interface ActionResult { success: boolean; error?: string }

async function setTenantStatus(resellerId: string, status: 'ACTIVE' | 'INACTIVE'): Promise<ActionResult> {
  await requireSuperAdmin()
  const tenant = await (prisma as any).reseller.findFirst({
    where: { id: resellerId },
    select: { slug: true, owner: { select: { role: true } } },
  })
  if (!tenant) return { success: false, error: 'Reseller tidak ditemukan.' }
  // Akun platform milik Super Admin tidak boleh dinonaktifkan
  if (tenant.owner?.role === 'SUPER_ADMIN') return { success: false, error: 'Akun AA Printech tidak bisa diubah statusnya.' }

  await (prisma as any).reseller.update({
    where: { id: resellerId },
    data: { subscriptionStatus: status, trialEndsAt: null },
  })
  revalidatePath('/admin/resellers')
  revalidatePath('/admin')
  revalidatePath(`/${tenant.slug}`)
  return { success: true }
}

export async function activateTenantAction(resellerId: string) {
  return setTenantStatus(resellerId, 'ACTIVE')
}

export async function deactivateTenantAction(resellerId: string) {
  return setTenantStatus(resellerId, 'INACTIVE')
}

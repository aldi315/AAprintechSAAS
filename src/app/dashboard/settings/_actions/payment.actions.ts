'use server'
/** Server Actions — WhatsApp toko dan rekening pencairan saldo reseller. */
import { revalidatePath } from 'next/cache'
import { logActivity } from '@/lib/activity'
import { checkBankAccounts } from '@/lib/bank-account-schema'
import { normalizeWhatsapp } from '@/lib/phone'
import { prisma } from '@/lib/prisma'
import { requireTenantManager } from '@/lib/reseller-guard'
import type { ResellerPayment } from '@/lib/reseller-payment'

export async function saveResellerPaymentAction(input: ResellerPayment): Promise<{ success: boolean; error?: string }> {
  const ctx = await requireTenantManager()
  if (ctx.role !== 'RESELLER') return { success: false, error: 'Rekening AA Printech diatur di Pengaturan admin.' }
  const whatsapp = normalizeWhatsapp(String(input?.whatsapp ?? ''))
  if (!whatsapp) return { success: false, error: 'Nomor WhatsApp tidak valid. Contoh: 081234567890' }
  const checked = checkBankAccounts(input?.accounts)
  if ('error' in checked) return { success: false, error: checked.error }

  try {
    const tenant = await prisma.reseller.findFirst({ where: { id: ctx.resellerId }, select: { settings: true } })
    if (!tenant) return { success: false, error: 'Toko tidak ditemukan.' }
    const settings = tenant.settings && typeof tenant.settings === 'object' ? tenant.settings : {}
    await prisma.reseller.update({ where: { id: ctx.resellerId }, data: { settings: { ...settings, payment: { whatsapp, accounts: checked.data } } } })
  } catch (err) {
    console.error('[saveResellerPaymentAction]', err)
    return { success: false, error: 'Rekening gagal disimpan. Coba lagi.' }
  }
  await logActivity('store.updated', 'WhatsApp dan rekening pencairan')
  revalidatePath('/dashboard', 'layout')
  return { success: true }
}

'use server'
/**
 * Server Actions — Rekening bank tujuan transfer manual (Super Admin)
 */
import { revalidatePath } from 'next/cache'
import { requireSuperAdmin } from '@/lib/session'
import { prisma } from '@/lib/prisma'
import { checkBankAccounts } from '@/lib/bank-account-schema'
import { BANK_ACCOUNTS_KEY, type BankAccount } from '@/lib/bank-transfer.shared'
import { logActivity } from '@/lib/activity'

interface ActionResult { success: boolean; error?: string }

export async function saveBankAccountsAction(accounts: BankAccount[]): Promise<ActionResult> {
  await requireSuperAdmin()

  const checked = checkBankAccounts(accounts)
  if ('error' in checked) return { success: false, error: checked.error }

  const value = JSON.stringify(checked.data)
  try {
    await prisma.siteSetting.upsert({
      where: { key: BANK_ACCOUNTS_KEY },
      create: { key: BANK_ACCOUNTS_KEY, value },
      update: { value },
    })
  } catch (err) {
    console.error('[saveBankAccountsAction]', err)
    return { success: false, error: 'Rekening gagal disimpan karena gangguan server.' }
  }

  await logActivity('settings.updated', 'Rekening bank')
  revalidatePath('/admin/settings')
  revalidatePath('/dashboard', 'layout')
  return { success: true }
}

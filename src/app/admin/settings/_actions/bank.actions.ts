'use server'
/**
 * Server Actions — Rekening bank tujuan transfer manual (Super Admin)
 */
import { z } from 'zod'
import { revalidatePath } from 'next/cache'
import { requireSuperAdmin } from '@/lib/session'
import { prisma } from '@/lib/prisma'
import { accountNumberError, BANK_ACCOUNTS_KEY, cleanAccountNumber, MAX_BANK_ACCOUNTS, type BankAccount } from '@/lib/bank-transfer.shared'

interface ActionResult { success: boolean; error?: string }

const AccountSchema = z.object({
  bank: z.string().trim().min(2, 'Nama bank wajib diisi.').max(40),
  number: z.string().transform(cleanAccountNumber).superRefine((v, ctx) => {
    const message = accountNumberError(v)
    if (message) ctx.addIssue({ code: 'custom', message })
  }),
  holder: z.string().trim().min(2, 'Nama pemilik rekening wajib diisi.').max(80),
})

export async function saveBankAccountsAction(accounts: BankAccount[]): Promise<ActionResult> {
  await requireSuperAdmin()

  const parsed = z.array(AccountSchema).max(MAX_BANK_ACCOUNTS, `Maksimal ${MAX_BANK_ACCOUNTS} rekening.`).safeParse(accounts)
  if (!parsed.success) {
    const issue = parsed.error.issues[0]
    const row = issue?.path[0]
    // Sebutkan barisnya: beberapa rekening bisa diisi sekaligus
    const where = typeof row === 'number' ? `Rekening ke-${row + 1}${accounts[row]?.bank ? ` (${accounts[row].bank})` : ''}: ` : ''
    return { success: false, error: `${where}${issue?.message ?? 'Data rekening tidak valid.'}` }
  }

  const value = JSON.stringify(parsed.data)
  try {
    await (prisma as any).siteSetting.upsert({
      where: { key: BANK_ACCOUNTS_KEY },
      create: { key: BANK_ACCOUNTS_KEY, value },
      update: { value },
    })
  } catch (err) {
    console.error('[saveBankAccountsAction]', err)
    return { success: false, error: 'Rekening gagal disimpan karena gangguan server.' }
  }

  revalidatePath('/admin/settings')
  revalidatePath('/dashboard', 'layout')
  return { success: true }
}

'use server'
/**
 * Server Actions — Rekening bank tujuan transfer manual (Super Admin)
 */
import { z } from 'zod'
import { revalidatePath } from 'next/cache'
import { requireSuperAdmin } from '@/lib/session'
import { prisma } from '@/lib/prisma'
import { BANK_ACCOUNTS_KEY, MAX_BANK_ACCOUNTS, type BankAccount } from '@/lib/bank-transfer.shared'

interface ActionResult { success: boolean; error?: string }

const AccountSchema = z.object({
  bank: z.string().trim().min(2, 'Nama bank wajib diisi.').max(40),
  number: z.string().trim().regex(/^[0-9 .-]{5,30}$/, 'Nomor rekening hanya boleh berisi angka.'),
  holder: z.string().trim().min(2, 'Nama pemilik rekening wajib diisi.').max(80),
})

export async function saveBankAccountsAction(accounts: BankAccount[]): Promise<ActionResult> {
  await requireSuperAdmin()

  const parsed = z.array(AccountSchema).max(MAX_BANK_ACCOUNTS, `Maksimal ${MAX_BANK_ACCOUNTS} rekening.`).safeParse(accounts)
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? 'Data rekening tidak valid.' }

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

/**
 * SERVER LIB — Rekening bank tujuan transfer (dari SiteSetting).
 */
import { cache } from 'react'
import { prisma } from '@/lib/prisma'
import { BANK_ACCOUNTS_KEY, parseBankAccounts, type BankAccount } from '@/lib/bank-transfer.shared'

export const getBankAccounts = cache(async (): Promise<BankAccount[]> => {
  try {
    const row = await (prisma as any).siteSetting.findUnique({ where: { key: BANK_ACCOUNTS_KEY } })
    return parseBankAccounts(row?.value)
  } catch (err) {
    console.error('[bank-transfer] gagal membaca rekening:', err)
    return []
  }
})

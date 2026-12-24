/** Pemeriksaan daftar rekening, dipakai Pengaturan admin dan Pengaturan reseller. */
import { z } from 'zod'
import { accountNumberError, cleanAccountNumber, MAX_BANK_ACCOUNTS, type BankAccount } from '@/lib/bank-transfer.shared'

const AccountSchema = z.object({
  bank: z.string().trim().min(2, 'Nama bank wajib diisi.').max(40),
  number: z.string().transform(cleanAccountNumber).superRefine((v, ctx) => {
    const message = accountNumberError(v)
    if (message) ctx.addIssue({ code: 'custom', message })
  }),
  holder: z.string().trim().min(2, 'Nama pemilik rekening wajib diisi.').max(80),
})

export function checkBankAccounts(accounts: BankAccount[]): { data: BankAccount[] } | { error: string } {
  const parsed = z.array(AccountSchema).max(MAX_BANK_ACCOUNTS, `Maksimal ${MAX_BANK_ACCOUNTS} rekening.`).safeParse(accounts)
  if (parsed.success) return { data: parsed.data }
  const issue = parsed.error.issues[0]
  const row = issue?.path[0]
  // Sebutkan barisnya: beberapa rekening bisa diisi sekaligus
  const where = typeof row === 'number' ? `Rekening ke-${row + 1}${accounts[row]?.bank ? ` (${accounts[row].bank})` : ''}: ` : ''
  return { error: `${where}${issue?.message ?? 'Data rekening tidak valid.'}` }
}

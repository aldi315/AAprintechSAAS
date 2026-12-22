/**
 * SHARED LIB — Pembayaran transfer bank manual (aman dipakai di client & server).
 *
 * Rekening tujuan disimpan Super Admin di SiteSetting (JSON). Bukti transfer disimpan
 * sebagai baris Payment dengan provider 'transfer' — tidak perlu migrasi database.
 */
export type BankAccount = { bank: string; number: string; holder: string }

export const BANK_ACCOUNTS_KEY = 'payment.bankAccounts'
export const MAX_BANK_ACCOUNTS = 5
export const TRANSFER_PROVIDER = 'transfer'

/** Isi payload Payment untuk transfer manual */
export type TransferPayload = {
  weddingId: string
  proofUrl: string
  senderName: string
  senderBank: string
  note?: string
  submittedBy?: string | null
  rejectReason?: string
  reviewedAt?: string
}

export function parseBankAccounts(raw: string | null | undefined): BankAccount[] {
  if (!raw) return []
  try {
    const list = JSON.parse(raw)
    if (!Array.isArray(list)) return []
    return list
      .filter((a) => a && typeof a.bank === 'string' && typeof a.number === 'string' && typeof a.holder === 'string')
      .map((a) => ({ bank: a.bank, number: a.number, holder: a.holder }))
      .slice(0, MAX_BANK_ACCOUNTS)
  } catch {
    return []
  }
}

/** order id transfer: TRF-<weddingId>-<waktu base36> */
export const transferOrderId = (weddingId: string) => `TRF-${weddingId}-${Date.now().toString(36)}`

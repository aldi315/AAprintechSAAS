/** WhatsApp toko reseller dan rekening tujuan pencairan saldonya. Disimpan di Reseller.settings.payment. */
import { parseBankAccounts, type BankAccount } from '@/lib/bank-transfer.shared'

export interface ResellerPayment { whatsapp: string; accounts: BankAccount[] }

export function resellerPaymentOf(settings: unknown): ResellerPayment {
  const p = (settings && typeof settings === 'object' ? (settings as Record<string, unknown>).payment : null) as Partial<ResellerPayment> | null | undefined
  return {
    whatsapp: typeof p?.whatsapp === 'string' && /^628\d+$/.test(p.whatsapp) ? p.whatsapp : '',
    accounts: parseBankAccounts(JSON.stringify(p?.accounts ?? [])),
  }
}

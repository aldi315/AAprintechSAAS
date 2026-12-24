/**
 * SHARED LIB — Pembayaran transfer bank manual (aman dipakai di client & server).
 *
 * Rekening tujuan disimpan Super Admin di SiteSetting (JSON). Bukti transfer disimpan
 * sebagai baris Payment dengan provider 'transfer' — tidak perlu migrasi database.
 */
import type { BillItems } from '@/lib/features.shared'

export type BankAccount = { bank: string; number: string; holder: string }

export const BANK_ACCOUNTS_KEY = 'payment.bankAccounts'
export const MAX_BANK_ACCOUNTS = 5
export const TRANSFER_PROVIDER = 'transfer'

/** Cara bayar manual; keduanya diperiksa admin lewat bukti yang sama */
export type ManualMethod = 'bank' | 'qris'

/** Isi payload Payment untuk transfer manual */
export type TransferPayload = {
  weddingId: string
  /** Kosong pada bukti lama = transfer bank */
  method?: ManualMethod
  /** Yang dibayar; kosong pada bukti lama = undangannya saja */
  items?: BillItems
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

/** Nomor yang disalin dari WhatsApp/m-banking sering membawa karakter tak terlihat, spasi khusus, atau tanda hubung lain */
export const cleanAccountNumber = (raw: string) =>
  raw.replace(/\p{Cf}/gu, '').replace(/\p{Pd}/gu, '-').replace(/\s+/g, ' ').trim()

/** Pesan kesalahan nomor rekening (sudah lewat cleanAccountNumber), null bila benar */
export function accountNumberError(value: string): string | null {
  if (!value) return 'Nomor rekening wajib diisi.'
  const invalid = [...new Set(value.match(/[^0-9 .-]/gu) ?? [])]
  if (invalid.length) return `Nomor rekening hanya boleh berisi angka. Hapus karakter ini: ${invalid.join(' ')}`
  const digits = value.replace(/\D/g, '').length
  if (digits < 5 || value.length > 30) return 'Nomor rekening harus 5 sampai 30 angka.'
  return null
}

/** order id transfer: TRF-<weddingId>-<waktu base36> */
export const transferOrderId = (weddingId: string) => `TRF-${weddingId}-${Date.now().toString(36)}`

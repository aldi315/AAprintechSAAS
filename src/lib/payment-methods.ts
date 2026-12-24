/**
 * SERVER LIB — Cara bayar yang diizinkan Super Admin (Pengaturan > Cara Pembayaran).
 * Tanpa baris di SiteSetting = aktif. Saklar QRIS tersimpan bersama gambarnya (lihat qris.ts).
 */
import { cache } from 'react'
import { prisma } from '@/lib/prisma'
import { getBankAccounts } from '@/lib/bank-transfer'
import { midtransConfigured, type MidtransMode } from '@/lib/midtrans'
import type { BankAccount } from '@/lib/bank-transfer.shared'

export const PAYMENT_SWITCH_KEYS = { midtrans: 'payment.midtransActive', bank: 'payment.bankActive' } as const
export type PaymentSwitch = keyof typeof PAYMENT_SWITCH_KEYS
/** Mode Midtrans untuk transaksi baru; tanpa baris = production */
export const MIDTRANS_MODE_KEY = 'payment.midtransMode'

export const getPaymentSwitches = cache(async (): Promise<Record<PaymentSwitch, boolean> & { midtransMode: MidtransMode }> => {
  try {
    const rows = await prisma.siteSetting.findMany({ where: { key: { in: [...Object.values(PAYMENT_SWITCH_KEYS), MIDTRANS_MODE_KEY] } } })
    const on = (key: string) => rows.find((r) => r.key === key)?.value !== 'off'
    return { midtrans: on(PAYMENT_SWITCH_KEYS.midtrans), bank: on(PAYMENT_SWITCH_KEYS.bank), midtransMode: rows.find((r) => r.key === MIDTRANS_MODE_KEY)?.value === 'sandbox' ? 'sandbox' : 'production' }
  } catch (err) {
    // Tidak yakin mana yang dimatikan admin: lebih aman tidak menawarkannya
    console.error('[cara-bayar] gagal membaca pengaturan:', err)
    return { midtrans: false, bank: false, midtransMode: 'production' }
  }
})

/**
 * Mode untuk memulai pembayaran online baru; null = tidak ditawarkan ke pengguna ini.
 * Sandbox memakai uang pura-pura tetapi tetap melunasi undangan, jadi hanya untuk Super Admin.
 * Transaksi yang sudah berjalan tetap diproses walau dimatikan.
 */
export async function midtransModeFor(role: string): Promise<MidtransMode | null> {
  const { midtrans, midtransMode: mode } = await getPaymentSwitches()
  if (!midtrans || !midtransConfigured(mode)) return null
  return mode === 'sandbox' && role !== 'SUPER_ADMIN' ? null : mode
}

/** Rekening yang ditawarkan ke pelanggan: kosong bila transfer bank dimatikan */
export const getOfferedBankAccounts = async (): Promise<BankAccount[]> =>
  (await getPaymentSwitches()).bank ? getBankAccounts() : []

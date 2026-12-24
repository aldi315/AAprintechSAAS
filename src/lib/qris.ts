/** SERVER LIB — QRIS statis untuk pembayaran manual (dari SiteSetting, dengan gambar bawaan). */
import { cache } from 'react'
import { prisma } from '@/lib/prisma'

export interface QrisSetting { url: string; active: boolean }

export const QRIS_KEY = 'payment.qris'
export const DEFAULT_QRIS: QrisSetting = { url: '/brand/qris-aaprintech.webp', active: true }

export const getQris = cache(async (): Promise<QrisSetting> => {
  try {
    const row = await prisma.siteSetting.findUnique({ where: { key: QRIS_KEY } })
    if (!row?.value) return DEFAULT_QRIS
    const saved = JSON.parse(row.value)
    return { url: saved.url || DEFAULT_QRIS.url, active: saved.active === true }
  } catch (err) {
    // Tidak yakin QRIS mana yang berlaku: lebih aman tidak menampilkannya
    console.error('[qris] gagal membaca pengaturan:', err)
    return { ...DEFAULT_QRIS, active: false }
  }
})

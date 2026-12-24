/**
 * SERVER LIB — Harga fitur tambahan dan pelunasan tagihan undangan.
 */
import { cache } from 'react'
import { prisma } from '@/lib/prisma'
import { FEATURE_KEYS, type BillItems, type FeaturePrices } from '@/lib/features.shared'

export const DEFAULT_FEATURE_PRICE = 20_000
export const featurePriceKey = (key: string) => `feature.${key}.price`

type Db = Pick<typeof prisma, 'wedding' | 'weddingFeature'>

export const getFeaturePrices = cache(async (): Promise<FeaturePrices> => {
  const rows = await prisma.siteSetting.findMany({ where: { key: { in: FEATURE_KEYS.map(featurePriceKey) } } })
  return Object.fromEntries(FEATURE_KEYS.map((key) => {
    const value = Number(rows.find((r) => r.key === featurePriceKey(key))?.value ?? NaN)
    return [key, Number.isInteger(value) && value >= 0 ? value : DEFAULT_FEATURE_PRICE]
  })) as FeaturePrices
})

/** Fitur gratis langsung aktif */
export const newFeature = (feature: string, price: number) => ({ feature, price, paidAt: price > 0 ? null : new Date() })

/**
 * Lunasi yang dibayar. Undangannya hanya lunas bila bagiannya menutup harga sekarang: transaksi lama bisa
 * dibayar setelah pindah ke template yang lebih mahal. `items` kosong = pembayaran sebelum ada fitur tambahan.
 */
export async function settleBill(db: Db, weddingId: string, amount: number, items: BillItems | undefined): Promise<void> {
  const base = items ? items.base : amount
  if (base > 0) await db.wedding.updateMany({ where: { id: weddingId, paidAt: null, price: { lte: base } }, data: { paidAt: new Date() } })

  const features = Object.entries(items?.features ?? {})
  if (!features.length || !(await db.wedding.findUnique({ where: { id: weddingId }, select: { id: true } }))) return
  for (const [feature, price] of features) {
    // Fitur yang dilepas setelah transaksinya dibuat tetap diberikan karena sudah dibayar
    await db.weddingFeature.createMany({ data: [{ weddingId, feature, price }], skipDuplicates: true })
    await db.weddingFeature.updateMany({ where: { weddingId, feature, paidAt: null }, data: { price, paidAt: new Date() } })
  }
}

/** Uangnya dikembalikan. true = harga undangannya ikut kembali, bukan hanya fiturnya. */
export async function unsettleBill(db: Db, weddingId: string, items: BillItems | undefined): Promise<boolean> {
  await db.weddingFeature.updateMany({ where: { weddingId, feature: { in: Object.keys(items?.features ?? {}) } }, data: { paidAt: null } })
  if (items && !(items.base > 0)) return false
  await db.wedding.updateMany({ where: { id: weddingId }, data: { paidAt: null } })
  return true
}

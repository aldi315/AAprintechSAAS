/**
 * SERVER LIB — Harga fitur tambahan dan pelunasan tagihan undangan.
 */
import { cache } from 'react'
import { prisma } from '@/lib/prisma'
import { isPlatformTenant } from '@/application/queries/wedding.queries'
import { lockWedding } from '@/lib/commission'
import { FEATURE_KEYS, featureShare, type BillItems, type FeaturePrices } from '@/lib/features.shared'

export const DEFAULT_FEATURE_PRICE = 20_000
export const DEFAULT_RESELLER_PERCENT = 50
export const RESELLER_PERCENT_KEY = 'feature.resellerPercent'
export const featurePriceKey = (key: string) => `feature.${key}.price`

type Db = Pick<typeof prisma, 'wedding' | 'weddingFeature' | '$queryRaw'>

export const getFeaturePrices = cache(async (): Promise<FeaturePrices> => {
  const rows = await prisma.siteSetting.findMany({ where: { key: { in: FEATURE_KEYS.map(featurePriceKey) } } })
  return Object.fromEntries(FEATURE_KEYS.map((key) => {
    const value = Number(rows.find((r) => r.key === featurePriceKey(key))?.value ?? NaN)
    return [key, Number.isInteger(value) && value >= 0 ? value : DEFAULT_FEATURE_PRICE]
  })) as FeaturePrices
})

/** Bagian reseller dari harga fitur yang dibayar pelanggannya */
export const getResellerPercent = cache(async (): Promise<number> => {
  const value = Number((await prisma.siteSetting.findUnique({ where: { key: RESELLER_PERCENT_KEY } }))?.value ?? NaN)
  return Number.isInteger(value) && value >= 0 && value <= 100 ? value : DEFAULT_RESELLER_PERCENT
})

/**
 * Harga fitur dan bagian resellernya untuk satu undangan, sejalan dengan harga template:
 * pelanggan membayar penuh dan resellernya mendapat komisi; undangan reseller tanpa pelanggan langsung dipotong bagiannya.
 */
export async function featureTerms(resellerId: string, hasCustomer: boolean): Promise<{ prices: FeaturePrices; percent: number }> {
  const [prices, percent, platform] = await Promise.all([getFeaturePrices(), getResellerPercent(), isPlatformTenant(resellerId)])
  if (platform) return { prices, percent: 0 }
  if (hasCustomer) return { prices, percent }
  return { prices: Object.fromEntries(FEATURE_KEYS.map((key) => [key, prices[key] - featureShare(prices[key], percent)])) as FeaturePrices, percent: 0 }
}

/** Fitur gratis langsung aktif */
export const newFeature = (feature: string, price: number, resellerPercent = 0) => ({ feature, price, resellerPercent, paidAt: price > 0 ? null : new Date() })

/**
 * Lunasi yang dibayar. Undangannya hanya lunas bila bagiannya menutup harga sekarang: transaksi lama bisa
 * dibayar setelah pindah ke template yang lebih mahal. `items` kosong = pembayaran sebelum ada fitur tambahan.
 */
export async function settleBill(db: Db, weddingId: string, amount: number, items: BillItems | undefined): Promise<void> {
  await lockWedding(db, weddingId)
  const base = items ? items.base : amount
  if (base > 0) await db.wedding.updateMany({ where: { id: weddingId, paidAt: null, price: { lte: base } }, data: { paidAt: new Date() } })

  const features = Object.entries(items?.features ?? {})
  if (!features.length) return
  const wedding = await db.wedding.findUnique({ where: { id: weddingId }, select: { resellerId: true, customerId: true } })
  if (!wedding) return
  for (const [feature, price] of features) {
    const { count } = await db.weddingFeature.updateMany({ where: { weddingId, feature, paidAt: null }, data: { price, paidAt: new Date() } })
    if (count) continue
    // Fitur yang dilepas setelah transaksinya dibuat tetap diberikan karena sudah dibayar; yang sudah aktif dilewati
    const { percent } = await featureTerms(wedding.resellerId, Boolean(wedding.customerId))
    await db.weddingFeature.createMany({ data: [{ ...newFeature(feature, price, percent), weddingId, paidAt: new Date() }], skipDuplicates: true })
  }
}

/** Uangnya dikembalikan. true = harga undangannya ikut kembali, bukan hanya fiturnya. */
export async function unsettleBill(db: Db, weddingId: string, items: BillItems | undefined): Promise<boolean> {
  await lockWedding(db, weddingId)
  await db.weddingFeature.updateMany({ where: { weddingId, feature: { in: Object.keys(items?.features ?? {}) } }, data: { paidAt: null } })
  if (items && !(items.base > 0)) return false
  await db.wedding.updateMany({ where: { id: weddingId }, data: { paidAt: null } })
  return true
}

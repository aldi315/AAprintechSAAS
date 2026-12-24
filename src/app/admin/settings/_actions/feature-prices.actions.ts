'use server'
/** Server Actions — harga fitur tambahan undangan (Super Admin) */
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { logActivity } from '@/lib/activity'
import { featurePriceKey, RESELLER_PERCENT_KEY } from '@/lib/features'
import { FEATURES, FEATURE_KEYS, formatPrice, type FeaturePrices } from '@/lib/features.shared'
import { prisma } from '@/lib/prisma'
import { requireSuperAdmin } from '@/lib/session'

const PricesSchema = z.record(z.enum(FEATURE_KEYS), z.number().int().min(0).max(10_000_000))

const PercentSchema = z.number().int().min(0).max(100)

/** Berlaku untuk pilihan baru; undangan yang sudah memilih fiturnya memakai harga dan persen saat dipilih. */
export async function saveFeaturePricesAction(prices: FeaturePrices, resellerPercent: number): Promise<{ success: boolean; error?: string }> {
  await requireSuperAdmin()
  const parsed = PricesSchema.safeParse(prices)
  if (!parsed.success) return { success: false, error: 'Isi harga dengan angka bulat, 0 sampai Rp 10.000.000.' }
  const percent = PercentSchema.safeParse(resellerPercent)
  if (!percent.success) return { success: false, error: 'Isi bagian reseller dengan angka bulat, 0 sampai 100 persen.' }
  try {
    const rows: [string, number][] = [...FEATURE_KEYS.map((key): [string, number] => [featurePriceKey(key), parsed.data[key]]), [RESELLER_PERCENT_KEY, percent.data]]
    await prisma.$transaction(rows.map(([key, n]) => prisma.siteSetting.upsert({ where: { key }, create: { key, value: String(n) }, update: { value: String(n) } })))
  } catch (err) {
    console.error('[saveFeaturePricesAction]', err)
    return { success: false, error: 'Harga gagal disimpan karena gangguan server.' }
  }
  await logActivity('settings.updated', [...FEATURES.map((f) => `${f.name} ${formatPrice(parsed.data[f.key])}`), `bagian reseller ${percent.data}%`].join(', '))
  revalidatePath('/', 'layout')
  return { success: true }
}

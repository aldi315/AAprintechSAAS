'use server'
/** Server Actions — harga fitur tambahan undangan (Super Admin) */
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { logActivity } from '@/lib/activity'
import { featurePriceKey } from '@/lib/features'
import { FEATURES, FEATURE_KEYS, formatPrice, type FeaturePrices } from '@/lib/features.shared'
import { prisma } from '@/lib/prisma'
import { requireSuperAdmin } from '@/lib/session'

const PricesSchema = z.record(z.enum(FEATURE_KEYS), z.number().int().min(0).max(10_000_000))

/** Berlaku untuk pilihan baru; undangan yang sudah memilih fiturnya memakai harga saat dipilih. */
export async function saveFeaturePricesAction(prices: FeaturePrices): Promise<{ success: boolean; error?: string }> {
  await requireSuperAdmin()
  const parsed = PricesSchema.safeParse(prices)
  if (!parsed.success) return { success: false, error: 'Isi harga dengan angka bulat, 0 sampai Rp 10.000.000.' }
  try {
    await prisma.$transaction(FEATURE_KEYS.map((key) => {
      const value = String(parsed.data[key])
      return prisma.siteSetting.upsert({ where: { key: featurePriceKey(key) }, create: { key: featurePriceKey(key), value }, update: { value } })
    }))
  } catch (err) {
    console.error('[saveFeaturePricesAction]', err)
    return { success: false, error: 'Harga gagal disimpan karena gangguan server.' }
  }
  await logActivity('settings.updated', FEATURES.map((f) => `${f.name} ${formatPrice(parsed.data[f.key])}`).join(', '))
  revalidatePath('/', 'layout')
  return { success: true }
}

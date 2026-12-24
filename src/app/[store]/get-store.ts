import { cache } from 'react'
import { prisma } from '@/lib/prisma'
import { isLocked } from '@/core/entities/subscription.entity'
import { resellerPaymentOf } from '@/lib/reseller-payment'
import { isReservedSlug, storeSettingsOf } from '@/lib/reseller-store'

/** Toko reseller dari alamatnya; null bila tidak ada atau resellernya nonaktif */
export const getStore = cache(async (slug: string) => {
  if (!/^[a-z0-9-]{3,}$/.test(slug) || isReservedSlug(slug)) return null
  const reseller = await prisma.reseller.findFirst({
    where: { slug },
    select: { id: true, businessName: true, slug: true, settings: true, subscriptionStatus: true },
  })
  if (!reseller || isLocked(reseller)) return null
  const { whatsapp } = resellerPaymentOf(reseller.settings)
  return {
    ...reseller,
    store: storeSettingsOf(reseller.settings),
    whatsapp,
    /** Form pemesanan toko ini; kosong selama reseller belum mengisi nomor WhatsApp */
    orderPath: whatsapp ? `/${reseller.slug}/pesan` : '',
  }
})

/**
 * SERVER LIB — Catatan uang untuk tombol "Tandai lunas" / "Batalkan lunas" admin.
 * Pendapatan dihitung dari tabel Payment, jadi status lunas undangan dan Payment harus berubah bersama.
 */
import { prisma } from '@/lib/prisma'
import { MIDTRANS_PROVIDER } from '@/lib/midtrans'
import { TRANSFER_PROVIDER } from '@/lib/bank-transfer.shared'

/** Ditandai lunas admin tanpa bukti bayar di situs, misalnya tunai atau bukti lewat WhatsApp */
export const MANUAL_PROVIDER = 'manual'

type Db = Pick<typeof prisma, 'payment' | 'weddingFeature'>

/** Panggil hanya saat status lunas benar-benar berubah, di transaksi yang sama */
export async function recordManualPayment(db: Db, wedding: { id: string; resellerId: string; price: number }, paid: boolean): Promise<void> {
  const ofWedding = { payload: { path: ['weddingId'], equals: wedding.id } }

  if (!paid) {
    // Uang yang masuk lewat Midtrans tetap tercatat. Bukti bayar kembali menunggu supaya bisa diperiksa ulang.
    await db.payment.updateMany({ where: { ...ofWedding, provider: MANUAL_PROVIDER, status: 'PAID' }, data: { status: 'FAILED' } })
    await db.payment.updateMany({ where: { ...ofWedding, provider: TRANSFER_PROVIDER, status: 'PAID' }, data: { status: 'PENDING' } })
    return
  }

  // Bisa lebih dari satu: bukti undangan dan bukti fitur yang ditambah kemudian, setelah status lunasnya dibatalkan
  await db.payment.updateMany({ where: { ...ofWedding, provider: TRANSFER_PROVIDER, status: 'PENDING' }, data: { status: 'PAID' } })

  // Sebagian bisa sudah masuk: lewat Midtrans, atau undangannya lunas lebih dulu lalu fiturnya ditambah
  const features = await db.weddingFeature.aggregate({ where: { weddingId: wedding.id }, _sum: { price: true } })
  const recorded = await db.payment.aggregate({
    where: { ...ofWedding, status: 'PAID', provider: { not: MIDTRANS_PROVIDER.sandbox } },
    _sum: { amount: true },
  })
  const rest = Math.round(wedding.price + (features._sum.price ?? 0) - Number(recorded._sum.amount ?? 0))
  if (rest <= 0) return
  await db.payment.create({
    data: {
      resellerId: wedding.resellerId,
      provider: MANUAL_PROVIDER,
      externalId: `MAN-${wedding.id}-${Date.now().toString(36)}`,
      amount: rest,
      status: 'PAID',
      payload: { weddingId: wedding.id },
    },
  })
}

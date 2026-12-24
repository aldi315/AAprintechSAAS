/**
 * SERVER LIB — Saldo komisi reseller.
 * Pelanggan reseller membayar harga jual ke AA Printech. Selisihnya dengan harga reseller (Wedding.commission)
 * dicatat di ResellerCommission saat undangan lunas, terpisah dari undangannya supaya saldo tetap utuh
 * bila undangan dihapus. Saldo = komisi yang berlaku - pencairan yang diproses atau sudah ditransfer.
 */
import { joinNames } from '@/lib/event-kinds'
import { prisma } from '@/lib/prisma'

export const MIN_PAYOUT = 10_000

type Db = Pick<typeof prisma, 'wedding' | 'resellerCommission' | 'resellerPayout'>

/**
 * Samakan catatan komisi dengan status lunas undangan. Panggil setiap paidAt atau commission berubah; aman diulang.
 * Undangan yang sudah dihapus tidak mengubah apa pun, kecuali uangnya dikembalikan (refunded).
 */
export async function settleCommission(db: Db, weddingId: string, refunded = false): Promise<void> {
  const w = await db.wedding.findUnique({
    where: { id: weddingId },
    select: { resellerId: true, paidAt: true, commission: true, groomName: true, brideName: true },
  })
  if (!w && !refunded) return
  if (!w?.paidAt || w.commission <= 0) {
    await db.resellerCommission.updateMany({ where: { weddingId, voidedAt: null }, data: { voidedAt: new Date() } })
    return
  }
  // skipDuplicates: notifikasi Midtrans bisa datang bersamaan. Penerimanya tetap reseller saat pertama lunas.
  await db.resellerCommission.createMany({
    data: [{ weddingId, resellerId: w.resellerId, amount: w.commission, title: joinNames(w.groomName, w.brideName) }],
    skipDuplicates: true,
  })
  await db.resellerCommission.updateMany({ where: { weddingId }, data: { amount: w.commission, voidedAt: null } })
}

export interface Balance {
  /** Bisa minus bila pembayaran dibatalkan setelah komisinya dicairkan */
  available: number
  earned: number
  pending: number
  paidOut: number
}

const toBalance = (earned: number, pending: number, paidOut: number): Balance => ({ available: earned - pending - paidOut, earned, pending, paidOut })

export async function getBalances(resellerIds: string[], db: Db = prisma): Promise<Map<string, Balance>> {
  const resellerId = { in: resellerIds }
  const [commissions, payouts] = await Promise.all([
    db.resellerCommission.groupBy({ by: ['resellerId'], where: { resellerId, voidedAt: null }, _sum: { amount: true } }),
    db.resellerPayout.groupBy({ by: ['resellerId', 'status'], where: { resellerId, status: { not: 'REJECTED' } }, _sum: { amount: true } }),
  ])
  const paid = (id: string, status: string) => payouts.find((p) => p.resellerId === id && p.status === status)?._sum.amount ?? 0
  return new Map(resellerIds.map((id) => [
    id, toBalance(commissions.find((c) => c.resellerId === id)?._sum.amount ?? 0, paid(id, 'PENDING'), paid(id, 'PAID')),
  ]))
}

export const getBalance = async (resellerId: string, db?: Db) => (await getBalances([resellerId], db)).get(resellerId)!

/** Kunci saldo satu reseller selama transaksi, supaya dua permintaan bersamaan tidak memakai saldo yang sama */
export async function lockBalance(tx: Pick<typeof prisma, '$queryRaw'>, resellerId: string): Promise<void> {
  await tx.$queryRaw`SELECT "id" FROM "Reseller" WHERE "id" = ${resellerId} FOR UPDATE`
}

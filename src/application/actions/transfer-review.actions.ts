'use server'
/**
 * Server Actions — Super Admin memeriksa bukti bayar bank manual.
 * Konfirmasi: Payment → PAID dan undangan ditandai lunas.
 * Tolak: Payment → FAILED dengan alasan, pelanggan bisa mengirim bukti baru.
 */
import { revalidatePath } from 'next/cache'
import { requireSuperAdmin } from '@/lib/session'
import { prisma } from '@/lib/prisma'
import { TRANSFER_PROVIDER, type TransferPayload } from '@/lib/bank-transfer.shared'
import { logWeddingActivity } from '@/lib/activity'
import { settleCommission } from '@/lib/commission'
import { rupiah } from '@/lib/telegram'
import { settleBill } from '@/lib/features'

type Result = { success: true } | { success: false; error: string }

export async function reviewTransferAction(paymentId: string, approve: boolean, reason?: string): Promise<Result> {
  await requireSuperAdmin()
  const db = prisma

  const payment = await db.payment.findFirst({ where: { id: paymentId, provider: TRANSFER_PROVIDER } })
  if (!payment) return { success: false, error: 'Bukti bayar tidak ditemukan.' }
  if (payment.status !== 'PENDING') return { success: false, error: 'Bukti bayar ini sudah diproses.' }

  const payload = payment.payload as TransferPayload
  const rejectReason = reason?.trim()
  if (!approve && !rejectReason) return { success: false, error: 'Tulis alasan penolakan agar pelanggan tahu yang harus diperbaiki.' }

  const amount = Math.round(Number(payment.amount))
  const base = payload.items ? payload.items.base : amount
  if (approve) {
    const wedding = await db.wedding.findFirst({ where: { id: payload.weddingId }, select: { price: true, paidAt: true } })
    if (!wedding) return { success: false, error: 'Undangan untuk bukti bayar ini sudah tidak ada.' }
    if (base > 0 && !wedding.paidAt && wedding.price > base) {
      return {
        success: false,
        error: `Bukti ini untuk undangan seharga Rp ${base.toLocaleString('id-ID')}, sedangkan harga undangan sekarang Rp ${wedding.price.toLocaleString('id-ID')}. Tolak bukti ini dan minta pelanggan membayar sesuai harga.`,
      }
    }
  }

  const reviewed: TransferPayload = { ...payload, reviewedAt: new Date().toISOString(), ...(approve ? {} : { rejectReason: rejectReason!.slice(0, 200) }) }

  try {
    if (approve) {
      await db.$transaction(async (tx) => {
        await tx.payment.update({ where: { id: paymentId }, data: { status: 'PAID', payload: reviewed } })
        await settleBill(tx, payload.weddingId, amount, payload.items)
        await settleCommission(tx, payload.weddingId)
      })
    } else {
      await db.payment.update({ where: { id: paymentId }, data: { status: 'FAILED', payload: reviewed } })
    }
  } catch (err) {
    console.error('[reviewTransferAction]', err)
    return { success: false, error: 'Gagal menyimpan hasil pemeriksaan.' }
  }

  await logWeddingActivity(approve ? 'payment.approved' : 'payment.rejected', payload.weddingId, approve ? rupiah(Number(payment.amount)) : `Alasan: ${reviewed.rejectReason}`)
  revalidatePath('/admin', 'layout')
  revalidatePath(`/dashboard/weddings/${payload.weddingId}/bayar`)
  revalidatePath(`/dashboard/weddings/${payload.weddingId}`)
  return { success: true }
}

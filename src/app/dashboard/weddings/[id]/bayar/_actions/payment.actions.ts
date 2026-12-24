'use server'
import { joinNames } from '@/lib/event-kinds'
/**
 * Pembayaran undangan lewat Midtrans Snap.
 */
import { revalidatePath } from 'next/cache'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/infrastructure/auth/authOptions'
import { prisma } from '@/lib/prisma'
import { requireReseller, weddingScope } from '@/lib/reseller-guard'
import {
  applyTransactionStatus,
  createSnapTransaction,
  fetchTransactionStatus,
  MIDTRANS_PROVIDER,
  modeOfOrder,
  weddingIdFromOrder,
  weddingOrderId,
} from '@/lib/midtrans'
import { logWeddingActivity } from '@/lib/activity'
import { midtransModeFor } from '@/lib/payment-methods'
import { rupiah } from '@/lib/telegram'

type Result<T> = ({ success: true } & T) | { success: false; error: string }

async function findPayableWedding(weddingId: string) {
  const ctx = await requireReseller()
  const wedding = await prisma.wedding.findFirst({
    where: { id: weddingId, deletedAt: null, ...weddingScope(ctx) },
    select: {
      id: true, resellerId: true, slug: true, brideName: true, groomName: true, price: true, paidAt: true,
      template: { select: { name: true } },
    },
  })
  return wedding
}

export async function createPaymentAction(weddingId: string): Promise<Result<{ token: string; orderId: string; redirectUrl: string }>> {
  const mode = await midtransModeFor((await requireReseller()).role)
  if (!mode) return { success: false, error: 'Pembayaran online sedang tidak aktif. Muat ulang halaman, lalu pilih cara lain.' }

  const wedding = await findPayableWedding(weddingId)
  if (!wedding) return { success: false, error: 'Undangan tidak ditemukan.' }
  if (wedding.paidAt) return { success: false, error: 'Undangan ini sudah lunas.' }
  if (!(wedding.price > 0)) return { success: false, error: 'Undangan ini gratis, tidak perlu pembayaran.' }

  const session = await getServerSession(authOptions)
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? process.env.NEXTAUTH_URL ?? 'http://localhost:3000').replace(/\/$/, '')
  const orderId = weddingOrderId(wedding.id)
  const amount = Math.round(wedding.price)

  try {
    const snap = await createSnapTransaction({
      orderId,
      amount,
      itemName: `Undangan ${wedding.template?.name ?? ''} - ${joinNames(wedding.groomName, wedding.brideName)}`,
      customer: { name: session?.user?.name, email: session?.user?.email },
      finishUrl: `${appUrl}/dashboard/weddings/${wedding.id}/bayar`,
    }, mode)

    await prisma.payment.create({
      data: {
        resellerId: wedding.resellerId,
        provider: MIDTRANS_PROVIDER[mode],
        externalId: orderId,
        amount,
        status: 'PENDING',
        payload: { weddingId: wedding.id, snapToken: snap.token, redirectUrl: snap.redirect_url },
      },
    })

    await logWeddingActivity('payment.started', wedding.id, rupiah(amount))
    return { success: true, token: snap.token, orderId, redirectUrl: snap.redirect_url }
  } catch (e) {
    console.error('[midtrans] create transaction failed', e)
    return { success: false, error: 'Gagal membuat transaksi pembayaran. Coba lagi beberapa saat.' }
  }
}

/** Cek status langsung ke Midtrans (dipakai setelah popup ditutup / saat halaman dibuka lagi). */
export async function checkPaymentAction(orderId: string): Promise<Result<{ status: string }>> {
  const weddingId = weddingIdFromOrder(orderId)
  const wedding = weddingId ? await findPayableWedding(weddingId) : null
  const mode = wedding && (await modeOfOrder(orderId))
  if (!mode) return { success: false, error: 'Transaksi tidak ditemukan.' }

  let status
  try {
    status = await fetchTransactionStatus(orderId, mode)
  } catch (e) {
    console.error('[midtrans] status check failed', e)
    return { success: false, error: 'Status pembayaran belum bisa dicek. Jika Anda sudah membayar, jangan bayar ulang. Coba cek lagi beberapa saat, atau hubungi admin AA Printech.' }
  }
  if (!status) return { success: true, status: 'PENDING' }

  const result = await applyTransactionStatus(status)
  revalidatePath('/dashboard/weddings')
  revalidatePath(`/dashboard/weddings/${wedding.id}`)
  if (result === 'PAID' && !(await findPayableWedding(wedding.id))?.paidAt) {
    return { success: false, error: 'Pembayaran diterima, tetapi nominalnya kurang dari harga undangan sekarang. Hubungi admin AA Printech untuk menyelesaikannya.' }
  }
  return { success: true, status: result }
}

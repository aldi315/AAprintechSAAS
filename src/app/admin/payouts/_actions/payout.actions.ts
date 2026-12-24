'use server'
/** Server Action — Super Admin mencatat pencairan sudah ditransfer, atau menolaknya. Uangnya ditransfer sendiri lewat bank. */
import { revalidatePath } from 'next/cache'
import { logActivity } from '@/lib/activity'
import { getBalance, lockBalance } from '@/lib/commission'
import { prisma } from '@/lib/prisma'
import { requireSuperAdmin } from '@/lib/session'
import { rupiah } from '@/lib/telegram'

type Result = { success: true } | { success: false; error: string }

export async function processPayoutAction(id: string, paid: boolean, note = ''): Promise<Result> {
  await requireSuperAdmin()
  const text = String(note).trim().slice(0, 200)
  if (paid !== true && !text) return { success: false, error: 'Tulis alasan penolakan agar reseller tahu yang harus diperbaiki.' }

  const payout = await prisma.resellerPayout.findUnique({ where: { id: String(id) }, include: { reseller: { select: { businessName: true } } } })
  if (!payout) return { success: false, error: 'Pencairan tidak ditemukan.' }

  try {
    const error = await prisma.$transaction(async (tx) => {
      await lockBalance(tx, payout.resellerId)
      // Pembayaran pelanggan bisa dibatalkan setelah pencairan diajukan
      if (paid === true && (await getBalance(payout.resellerId, tx)).available < 0) {
        return 'Saldo reseller sudah tidak cukup karena ada pembayaran yang dibatalkan. Tolak pencairan ini.'
      }
      const { count } = await tx.resellerPayout.updateMany({
        where: { id: payout.id, status: 'PENDING' },
        data: { status: paid === true ? 'PAID' : 'REJECTED', note: text || null, processedAt: new Date() },
      })
      return count ? null : 'Pencairan ini sudah diproses. Muat ulang halaman.'
    })
    if (error) return { success: false, error }
  } catch (err) {
    console.error('[processPayoutAction]', err)
    return { success: false, error: 'Status pencairan gagal disimpan. Coba lagi.' }
  }

  await logActivity(paid === true ? 'payout.paid' : 'payout.rejected', `${payout.reseller.businessName} · ${rupiah(payout.amount)}${text ? ` · ${text}` : ''}`)
  revalidatePath('/admin', 'layout')
  revalidatePath('/dashboard/saldo')
  return { success: true }
}

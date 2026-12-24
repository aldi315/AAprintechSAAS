'use server'
/** Server Action — reseller mengajukan pencairan saldo komisinya. */
import { revalidatePath } from 'next/cache'
import { logActivity } from '@/lib/activity'
import { getBalance, lockBalance, MIN_PAYOUT } from '@/lib/commission'
import { prisma } from '@/lib/prisma'
import { requireTenantManager } from '@/lib/reseller-guard'
import { resellerPaymentOf } from '@/lib/reseller-payment'
import { notifyAdmin, rupiah } from '@/lib/telegram'

type Result = { success: true } | { success: false; error: string }

export async function requestPayoutAction(amount: number, accountNumber: string): Promise<Result> {
  const ctx = await requireTenantManager()
  if (ctx.role !== 'RESELLER') return { success: false, error: 'Pencairan hanya untuk reseller.' }
  if (!Number.isSafeInteger(amount) || amount < MIN_PAYOUT) return { success: false, error: `Pencairan minimal ${rupiah(MIN_PAYOUT)}.` }

  const tenant = await prisma.reseller.findFirst({ where: { id: ctx.resellerId }, select: { businessName: true, settings: true } })
  const account = resellerPaymentOf(tenant?.settings).accounts.find((a) => a.number === accountNumber)
  if (!tenant || !account) return { success: false, error: 'Rekening tidak ditemukan. Isi rekening di menu Pengaturan, lalu coba lagi.' }

  try {
    const error = await prisma.$transaction(async (tx) => {
      await lockBalance(tx, ctx.resellerId)
      if (await tx.resellerPayout.count({ where: { resellerId: ctx.resellerId, status: 'PENDING' } })) {
        return 'Pencairan sebelumnya masih diproses. Ajukan lagi setelah selesai.'
      }
      const { available } = await getBalance(ctx.resellerId, tx)
      if (amount > available) return `Saldo Anda ${rupiah(Math.max(0, available))}, kurang dari jumlah yang diajukan.`
      await tx.resellerPayout.create({
        data: { resellerId: ctx.resellerId, amount, bank: account.bank, accountNumber: account.number, accountHolder: account.holder },
      })
      return null
    })
    if (error) return { success: false, error }
  } catch (err) {
    console.error('[requestPayoutAction]', err)
    return { success: false, error: 'Pencairan gagal diajukan. Coba lagi.' }
  }

  await logActivity('payout.requested', rupiah(amount))
  notifyAdmin('🏦 Reseller mengajukan pencairan', [`Reseller: ${tenant.businessName}`, `Jumlah: ${rupiah(amount)}`], '/admin/payouts')
  revalidatePath('/dashboard/saldo')
  revalidatePath('/admin', 'layout')
  return { success: true }
}

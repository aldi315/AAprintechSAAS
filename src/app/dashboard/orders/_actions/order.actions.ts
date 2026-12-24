'use server'
/** Server Actions — pesanan dari form toko reseller: jadikan undangan untuk salah satu pelanggannya, atau hapus. */
import { revalidatePath } from 'next/cache'
import { logActivity, logWeddingActivity } from '@/lib/activity'
import { createWeddingFromOrder, deleteOrder } from '@/lib/order-to-wedding'
import { prisma } from '@/lib/prisma'
import { requireTenantManager } from '@/lib/reseller-guard'
import { notifyAdmin, rupiah } from '@/lib/telegram'

type Result = { success: true; id: string } | { success: false; error: string }

export async function createFromStoreOrderAction(orderId: string, templateId: string, customerId = ''): Promise<Result> {
  const ctx = await requireTenantManager()
  const customer = customerId
    ? await prisma.user.findFirst({ where: { id: String(customerId), tenantId: ctx.resellerId, role: 'MEMBER' }, select: { id: true } })
    : null
  if (!customer) return { success: false, error: 'Pilih pelanggan untuk undangan ini.' }

  const res = await createWeddingFromOrder({ orderId, templateId, orderOwner: ctx.resellerId, tenantId: ctx.resellerId, customerId: customer.id })
  if (!res.success) return res
  await logWeddingActivity('order.converted', res.id, `Pemesan ${res.customerName}`)
  notifyAdmin('💌 Undangan baru dibuat', [
    `Undangan: ${res.title}`,
    `Template: ${res.templateName}`,
    `Harga: ${res.price > 0 ? rupiah(res.price) : 'Gratis'}`,
    'Oleh: reseller, dari form tokonya',
  ], '/admin/invitations')
  revalidatePath('/dashboard/orders')
  revalidatePath('/dashboard/weddings')
  return { success: true, id: res.id }
}

export async function deleteStoreOrderAction(orderId: string): Promise<{ success: boolean; error?: string }> {
  const ctx = await requireTenantManager()
  try {
    const detail = await deleteOrder(orderId, ctx.resellerId)
    if (detail) await logActivity('order.deleted', detail)
    revalidatePath('/dashboard/orders')
    return { success: true }
  } catch (err) {
    console.error('[order] gagal menghapus pesanan toko:', err)
    return { success: false, error: 'Pesanan gagal dihapus. Coba lagi.' }
  }
}

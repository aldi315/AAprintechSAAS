'use server'
/** Server Actions — jadikan pesanan dari form AA Printech sebuah undangan, atau hapus pesanannya (Super Admin). */
import { revalidatePath } from 'next/cache'
import { getPlatformTenant } from '@/application/queries/wedding.queries'
import { logActivity, logWeddingActivity } from '@/lib/activity'
import { createWeddingFromOrder, deleteOrder } from '@/lib/order-to-wedding'
import { requireSuperAdmin } from '@/lib/session'

type Result = { success: true; id: string } | { success: false; error: string }

export async function createFromOrderAction(orderId: string, templateId: string): Promise<Result> {
  await requireSuperAdmin()
  const tenant = await getPlatformTenant()
  if (!tenant) return { success: false, error: 'Toko AA Printech belum ada, jadi undangan belum bisa dibuat.' }
  const res = await createWeddingFromOrder({ orderId, templateId, orderOwner: null, tenantId: tenant.id, customerId: null })
  if (!res.success) return res
  await logWeddingActivity('order.converted', res.id, `Pemesan ${res.customerName}`)
  revalidatePath('/admin/orders')
  revalidatePath('/admin/invitations')
  return { success: true, id: res.id }
}

export async function deleteOrderAction(orderId: string): Promise<{ success: boolean; error?: string }> {
  await requireSuperAdmin()
  try {
    const detail = await deleteOrder(orderId, null)
    if (detail) await logActivity('order.deleted', detail)
    revalidatePath('/admin/orders')
    return { success: true }
  } catch (err) {
    console.error('[order] gagal menghapus pesanan:', err)
    return { success: false, error: 'Pesanan gagal dihapus. Coba lagi.' }
  }
}

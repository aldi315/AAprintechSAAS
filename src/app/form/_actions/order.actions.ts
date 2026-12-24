'use server'
/** Server Action — kirim form pemesanan undangan (publik, tanpa login). */
import { headers } from 'next/headers'
import { prisma } from '@/lib/prisma'
import { getStore } from '@/app/[store]/get-store'
import { EVENT_KINDS } from '@/lib/event-kinds'
import { isMaintenanceMode } from '@/lib/maintenance'
import { OrderSchema, orderTitle, type OrderInput } from '@/lib/order-form'
import { clientIp, refundAttempt, takeAttempt } from '@/lib/rate-limit'
import { notifyAdmin } from '@/lib/telegram'
import { recordActivity } from '@/lib/activity-record'

export interface OrderResult {
  success: boolean
  error?: string
  /** Kolom yang salah, mis. "people.0.fullName" (sama dengan nama kolom di form) */
  field?: string
  title?: string
}

/** `storeSlug` diisi oleh form toko reseller: pesanannya masuk ke dashboard reseller itu */
export async function submitOrderAction(input: OrderInput, website = '', storeSlug = ''): Promise<OrderResult> {
  // Kolom tersembunyi yang hanya diisi robot: pura-pura berhasil
  if (website) return { success: true, title: '' }
  if (await isMaintenanceMode()) return { success: false, error: 'Situs sedang dalam pemeliharaan. Coba lagi nanti.' }

  const parsed = OrderSchema.safeParse(input)
  if (!parsed.success) {
    const issue = parsed.error.issues[0]
    return { success: false, error: issue?.message ?? 'Isian tidak valid.', field: issue?.path.join('.') }
  }
  const data = parsed.data

  const store = storeSlug ? await getStore(String(storeSlug)) : null
  if (storeSlug && !store?.orderPath) return { success: false, error: 'Toko ini sedang tidak menerima pesanan.' }

  const ip = clientIp((await headers()).get('x-forwarded-for'))
  const limits = [{ key: `order:ip:${ip}`, max: 5 }, { key: `order:${store?.id ?? 'all'}`, max: 100 }]
  if (!takeAttempt(limits)) return { success: false, error: 'Terlalu banyak kiriman. Coba lagi 15 menit lagi, atau hubungi admin lewat WhatsApp.' }

  const title = orderTitle(data)
  let templateName = ''
  try {
    if (data.templateId) {
      const template = await prisma.template.findFirst({ where: { id: data.templateId, active: true }, select: { name: true } })
      if (!template) {
        refundAttempt(limits)
        return { success: false, error: 'Template tidak tersedia lagi. Pilih template lain.', field: 'templateId' }
      }
      templateName = template.name
    }
    await prisma.invitationOrder.create({ data: { customerName: data.customerName, whatsapp: data.whatsapp, title, data, resellerId: store?.id ?? null } })
  } catch (err) {
    refundAttempt(limits)
    console.error('[order] gagal menyimpan pesanan:', err)
    return { success: false, error: 'Pesanan belum terkirim karena gangguan server. Isian Anda masih ada, coba kirim lagi.' }
  }

  await recordActivity({ name: data.customerName, resellerId: store?.id }, 'order.submitted', store ? `${title} · Toko ${store.businessName}` : title)
  // Pesanan toko diurus resellernya, jadi admin tidak dikabari
  if (store) return { success: true, title }
  notifyAdmin('📝 Pesanan baru dari form', [
    `Pemesan: ${data.customerName}`,
    `Undangan: ${title}`,
    `Acara: ${EVENT_KINDS[data.kind].label}`,
    `Template: ${templateName || 'belum dipilih'}`,
  ], '/admin/orders')
  return { success: true, title }
}

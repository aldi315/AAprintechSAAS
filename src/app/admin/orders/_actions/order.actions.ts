'use server'
/** Server Actions — jadikan pesanan dari form sebuah undangan, atau hapus pesanannya (Super Admin). */
import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { getPlatformTenant, priceForTemplate } from '@/application/queries/wedding.queries'
import { eventKindOf } from '@/lib/event-kinds'
import { fromLocalParts } from '@/lib/event-time'
import { fillSections, type OrderData } from '@/lib/order-form'
import { requireSuperAdmin } from '@/lib/session'
import { autoMeta, slugCandidates } from '@/lib/wedding-meta'
import { logActivity, logWeddingActivity } from '@/lib/activity'

type Result = { success: true; id: string } | { success: false; error: string }

class AlreadyCreated extends Error {}

export async function createFromOrderAction(orderId: string, templateId: string): Promise<Result> {
  await requireSuperAdmin()
  const [order, template, tenant] = await Promise.all([
    prisma.invitationOrder.findUnique({ where: { id: String(orderId) } }),
    prisma.template.findFirst({ where: { id: String(templateId) }, select: { id: true, name: true, themeConfig: true } }),
    getPlatformTenant(),
  ])
  if (!order) return { success: false, error: 'Pesanan tidak ditemukan. Muat ulang halaman.' }
  if (!template) return { success: false, error: 'Pilih template dulu.' }
  if (!tenant) return { success: false, error: 'Toko AA Printech belum ada, jadi undangan belum bisa dibuat.' }

  const data = order.data as unknown as OrderData
  const [first, second] = data.people
  if (eventKindOf(template.name).single !== !second) {
    return { success: false, error: second ? 'Template ini untuk satu nama, sedangkan pesanan berisi dua nama.' : 'Template ini untuk dua nama, sedangkan pesanan berisi satu nama.' }
  }
  if (order.weddingId && await prisma.wedding.findFirst({ where: { id: order.weddingId }, select: { id: true } })) {
    return { success: false, error: 'Undangan untuk pesanan ini sudah dibuat.' }
  }

  // Sampul memakai kata pertama nama undangan, jadi nama panggilan dipakai di sini;
  // nama lengkapnya masuk ke bagian profil mempelai
  const groomName = second ? first.nickname || first.fullName : first.fullName
  const brideName = second ? second.nickname || second.fullName : ''

  const candidates = [...slugCandidates(groomName, brideName), `undangan-${order.id.slice(-8)}`]
  // Undangan yang dihapus tetap memegang slug-nya, jadi deletedAt tidak disaring
  const taken = await prisma.wedding.findMany({ where: { slug: { in: candidates }, deletedAt: undefined }, select: { slug: true } })
  const slug = candidates.find((s) => !taken.some((t) => t.slug === s))
  if (!slug) return { success: false, error: 'Alamat undangan untuk nama ini sudah habis. Buat undangannya dari menu Undangan.' }

  const config = template.themeConfig as { sections?: Parameters<typeof fillSections>[0] } | null
  const price = await priceForTemplate(tenant.id, template.id)

  try {
    const id = await prisma.$transaction(async (tx) => {
      const wedding = await tx.wedding.create({
        data: {
          resellerId: tenant.id, templateId: template.id, slug, groomName, brideName, price,
          timezone: data.timezone, status: 'DRAFT',
          ...(Array.isArray(config?.sections) ? { customConfig: { ...config, sections: fillSections(config.sections, data) } as object } : {}),
          ...autoMeta(groomName, brideName, template.name),
          events: {
            create: data.events.map((e) => ({
              name: e.name,
              startTime: fromLocalParts(e.date, e.startTime, data.timezone)!,
              endTime: e.endTime ? fromLocalParts(e.date, e.endTime, data.timezone) : null,
              location: e.location,
              mapsUrl: e.mapsUrl || null,
            })),
          },
        },
        select: { id: true },
      })
      // Klik ganda atau dua admin bersamaan: hanya satu yang berhasil
      const { count } = await tx.invitationOrder.updateMany({ where: { id: order.id, weddingId: order.weddingId }, data: { weddingId: wedding.id } })
      if (!count) throw new AlreadyCreated()
      return wedding.id
    })
    await logWeddingActivity('order.converted', id, `Pemesan ${order.customerName}`)
    revalidatePath('/admin/orders')
    revalidatePath('/admin/invitations')
    return { success: true, id }
  } catch (err) {
    if (err instanceof AlreadyCreated) return { success: false, error: 'Undangan untuk pesanan ini sudah dibuat.' }
    console.error('[order] gagal membuat undangan:', err)
    return { success: false, error: 'Undangan gagal dibuat. Coba lagi.' }
  }
}

/** Undangan yang sudah dibuat dari pesanan ini tidak ikut terhapus */
export async function deleteOrderAction(orderId: string): Promise<{ success: boolean; error?: string }> {
  await requireSuperAdmin()
  try {
    const order = await prisma.invitationOrder.findUnique({ where: { id: String(orderId) }, select: { title: true, customerName: true } })
    await prisma.invitationOrder.deleteMany({ where: { id: String(orderId) } })
    if (order) await logActivity('order.deleted', `${order.title} · Pemesan ${order.customerName}`)
    revalidatePath('/admin/orders')
    return { success: true }
  } catch (err) {
    console.error('[order] gagal menghapus pesanan:', err)
    return { success: false, error: 'Pesanan gagal dihapus. Coba lagi.' }
  }
}

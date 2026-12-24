/** SERVER LIB — Jadikan pesanan dari form sebuah undangan draft. Pemanggil sudah memeriksa hak aksesnya. */
import { invoiceFor } from '@/application/queries/wedding.queries'
import { eventKindOf } from '@/lib/event-kinds'
import { fromLocalParts } from '@/lib/event-time'
import { fillSections, type OrderData } from '@/lib/order-form'
import { prisma } from '@/lib/prisma'
import { autoMeta, slugCandidates } from '@/lib/wedding-meta'

type Result =
  | { success: true; id: string; customerName: string; title: string; templateName: string; price: number }
  | { success: false; error: string }

class AlreadyCreated extends Error {}

export async function createWeddingFromOrder({ orderId, templateId, orderOwner, tenantId, customerId }: {
  orderId: string
  templateId: string
  /** Pemilik form: id reseller, atau null untuk form AA Printech */
  orderOwner: string | null
  /** Toko tempat undangannya dibuat */
  tenantId: string
  customerId: string | null
}): Promise<Result> {
  const [order, template] = await Promise.all([
    prisma.invitationOrder.findFirst({ where: { id: String(orderId), resellerId: orderOwner } }),
    prisma.template.findFirst({ where: { id: String(templateId), active: true }, select: { id: true, name: true, themeConfig: true } }),
  ])
  if (!order) return { success: false, error: 'Pesanan tidak ditemukan. Muat ulang halaman.' }
  if (!template) return { success: false, error: 'Pilih template dulu.' }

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
  const invoice = await invoiceFor(tenantId, template.id, customerId)

  try {
    const id = await prisma.$transaction(async (tx) => {
      const wedding = await tx.wedding.create({
        data: {
          resellerId: tenantId, customerId, templateId: template.id, slug, groomName, brideName, ...invoice,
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
      // Klik ganda atau dua orang bersamaan: hanya satu yang berhasil
      const { count } = await tx.invitationOrder.updateMany({ where: { id: order.id, weddingId: order.weddingId }, data: { weddingId: wedding.id } })
      if (!count) throw new AlreadyCreated()
      return wedding.id
    })
    return { success: true, id, customerName: order.customerName, title: order.title, templateName: template.name, price: invoice.price }
  } catch (err) {
    if (err instanceof AlreadyCreated) return { success: false, error: 'Undangan untuk pesanan ini sudah dibuat.' }
    console.error('[order] gagal membuat undangan:', err)
    return { success: false, error: 'Undangan gagal dibuat. Coba lagi.' }
  }
}

/** Undangan yang sudah dibuat dari pesanan ini tidak ikut terhapus. Hasilnya keterangan untuk log; null = tidak ditemukan. */
export async function deleteOrder(orderId: string, orderOwner: string | null): Promise<string | null> {
  const where = { id: String(orderId), resellerId: orderOwner }
  const order = await prisma.invitationOrder.findFirst({ where, select: { title: true, customerName: true } })
  await prisma.invitationOrder.deleteMany({ where })
  return order && `${order.title} · Pemesan ${order.customerName}`
}

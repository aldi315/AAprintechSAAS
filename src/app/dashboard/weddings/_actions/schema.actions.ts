'use server'
/**
 * Server Actions — Schema Editor
 * Simpan sections + theme ke wedding.customConfig (milik undangan itu saja,
 * tidak mengubah template yang dipakai undangan lain).
 */
import { z } from 'zod'
import { requireReseller, weddingScope } from '@/lib/reseller-guard'
import { invoiceFor } from '@/application/queries/wedding.queries'
import { prisma } from '@/lib/prisma'
import { lockWedding, settleCommission } from '@/lib/commission'
import { TRANSFER_PROVIDER } from '@/lib/bank-transfer.shared'
import { revalidatePath } from 'next/cache'
import { logWeddingActivity } from '@/lib/activity'
import { eventKindOf, joinNames } from '@/lib/event-kinds'
import { KIND_LOCKED, foreignName, namesLocked, restricted } from '@/lib/invitation-lock'

const SectionItemSchema = z.object({
  id: z.string(),
  type: z.string(),
  enabled: z.boolean(),
  props: z.record(z.string(), z.unknown()),
})

const ThemeDataSchema = z.object({
  primaryColor: z.string(),
  secondaryColor: z.string(),
  accentColor: z.string(),
  backgroundColor: z.string(),
  textColor: z.string(),
  fontHeading: z.string(),
  fontScript: z.string(),
  fontBody: z.string(),
})

const UpdateSchemaInput = z.object({
  weddingId: z.string().min(1),
  sections: z.array(SectionItemSchema).optional(),
  theme: ThemeDataSchema.optional(),
})

interface ActionResult { success: boolean; error?: string }

export async function updateSchemaAction(input: z.infer<typeof UpdateSchemaInput>): Promise<ActionResult> {
  const ctx = await requireReseller()
  const parsed = UpdateSchemaInput.safeParse(input)
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? 'Input tidak valid.' }
  }

  const { weddingId, sections, theme } = parsed.data

  // Verify ownership
  const wedding = await prisma.wedding.findFirst({
    where: { id: weddingId, ...weddingScope(ctx) },
    select: { id: true, templateId: true, customConfig: true, groomName: true, brideName: true, status: true, paidAt: true, publishedAt: true },
  })
  if (!wedding) return { success: false, error: 'Wedding tidak ditemukan.' }

  // Konfigurasi saat ini: milik undangan bila sudah pernah diedit, selain itu dari template
  const own = wedding.customConfig as any
  let currentConfig = own && Array.isArray(own.sections) && own.sections.length ? own : null
  if (!currentConfig) {
    const template = await prisma.template.findFirst({
      where: { id: wedding.templateId },
      select: { themeConfig: true },
    })
    currentConfig = (template?.themeConfig as any) ?? { version: 1, theme: {}, sections: [] }
  }

  if (sections && restricted(ctx.role) && namesLocked(wedding)) {
    const name = foreignName(sections, currentConfig.sections ?? [], wedding)
    if (name) {
      return {
        success: false,
        error: `Nama "${name}" berbeda dengan nama di undangan ini (${joinNames(wedding.groomName, wedding.brideName)}). Undangan yang sudah dibayar atau terbit tidak bisa diganti untuk orang lain. Hubungi admin bila ada salah ketik.`,
      }
    }
  }

  // Merge updates
  const updatedConfig = {
    version: 1,
    theme: theme ?? currentConfig.theme ?? {},
    sections: sections ?? currentConfig.sections ?? [],
  }

  await prisma.wedding.update({
    where: { id: weddingId },
    data: {
      customConfig: updatedConfig,
      // Lagu kini tersimpan di bagian Musik; kolom lama akan menimpanya bila masih terisi
      ...(sections?.some((s) => 'musicUrl' in s.props) ? { musicUrl: null } : {}),
    },
  })

  await logWeddingActivity('wedding.design', weddingId)
  revalidatePath(`/dashboard/weddings/${weddingId}/editor`)
  revalidatePath(`/${weddingId}`) // revalidate public page
  return { success: true }
}

export async function switchTemplateAction(weddingId: string, templateId: string): Promise<ActionResult> {
  const ctx = await requireReseller()

  const wedding = await prisma.wedding.findFirst({
    where: { id: weddingId, ...weddingScope(ctx) },
    select: { id: true, templateId: true, customerId: true, paidAt: true, publishedAt: true, price: true, commission: true, status: true, template: { select: { name: true } } },
  })
  if (!wedding) return { success: false, error: 'Wedding tidak ditemukan.' }

  const template = await prisma.template.findFirst({
    where: { id: templateId, ...(restricted(ctx.role) && templateId !== wedding.templateId ? { active: true } : {}) },
    select: { id: true, name: true },
  })
  if (!template) return { success: false, error: 'Template tidak ditemukan.' }
  if (restricted(ctx.role) && namesLocked(wedding) && eventKindOf(template.name).key !== eventKindOf(wedding.template.name).key) {
    return { success: false, error: KIND_LOCKED }
  }

  const { price: newPrice, commission: newCommission } = await invoiceFor(ctx.resellerId, templateId, wedding.customerId)
  if (newPrice > wedding.price) {
    const rupiah = (n: number) => `Rp ${n.toLocaleString('id-ID')}`
    // Sudah lunas: yang dibayar hanya harga template lama
    if (wedding.paidAt) {
      return {
        success: false,
        error: `Undangan ini lunas untuk harga ${rupiah(wedding.price)}, sedangkan template ini ${rupiah(newPrice)}. Pilih template dengan harga sama atau lebih murah, atau hubungi admin AA Printech untuk membayar selisihnya.`,
      }
    }
    // Terbit gratis lalu pindah ke template berbayar = terbit tanpa bayar
    if (wedding.status === 'PUBLISHED') {
      return { success: false, error: `Undangan sudah terbit. ${restricted(ctx.role) ? 'Hubungi admin untuk menjadikannya draft' : 'Jadikan draft dulu'}, lalu ganti ke template ini dan lakukan pembayaran.` }
    }
    // Bukti bayar yang sedang diperiksa dibuat untuk harga lama
    const reviewing = await prisma.payment.findFirst({
      where: { provider: TRANSFER_PROVIDER, status: 'PENDING', externalId: { startsWith: `TRF-${weddingId}-` } },
      select: { id: true },
    })
    if (reviewing) {
      return { success: false, error: 'Bukti bayar Anda sedang diperiksa. Ganti ke template yang lebih mahal bisa dilakukan setelah pemeriksaan selesai.' }
    }
  }

  // Syarat paidAt & status: batal bila pembayaran atau penerbitan terjadi bersamaan
  const count = await prisma.$transaction(async (tx) => {
    await lockWedding(tx, weddingId)
    const { count } = await tx.wedding.updateMany({
      where: { id: weddingId, paidAt: wedding.paidAt, status: wedding.status },
      // Ganti template = desain ikut template baru; harga ikut template baru selama belum lunas
      data: {
        templateId,
        customConfig: {},
        // Sudah lunas: harga reseller template baru yang lebih tinggi mengurangi komisinya, bukan bagian AA Printech
        ...(wedding.paidAt
          ? { commission: Math.min(wedding.commission, wedding.price - (newPrice - newCommission)) }
          : { price: newPrice, commission: newCommission }),
      },
    })
    if (count && wedding.paidAt) await settleCommission(tx, weddingId)
    return count
  })
  if (!count) return { success: false, error: 'Status undangan baru saja berubah. Muat ulang halaman, lalu coba lagi.' }

  await logWeddingActivity('wedding.template', weddingId, `Template ${template.name}`)
  revalidatePath('/dashboard/weddings')
  revalidatePath(`/dashboard/weddings/${weddingId}`)
  return { success: true }
}

'use server'
/**
 * Server Actions — Schema Editor
 * Simpan sections + theme ke wedding.customConfig (milik undangan itu saja,
 * tidak mengubah template yang dipakai undangan lain).
 */
import { z } from 'zod'
import { requireReseller, weddingScope } from '@/lib/reseller-guard'
import { priceForTemplate } from '@/application/queries/wedding.queries'
import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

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
  const wedding = await (prisma as any).wedding.findFirst({
    where: { id: weddingId, ...weddingScope(ctx) },
    select: { id: true, templateId: true, customConfig: true },
  })
  if (!wedding) return { success: false, error: 'Wedding tidak ditemukan.' }

  // Konfigurasi saat ini: milik undangan bila sudah pernah diedit, selain itu dari template
  const own = wedding.customConfig as any
  let currentConfig = own && Array.isArray(own.sections) && own.sections.length ? own : null
  if (!currentConfig) {
    const template = await (prisma as any).template.findFirst({
      where: { id: wedding.templateId },
      select: { themeConfig: true },
    })
    currentConfig = (template?.themeConfig as any) ?? { version: 1, theme: {}, sections: [] }
  }

  // Merge updates
  const updatedConfig = {
    version: 1,
    theme: theme ?? currentConfig.theme ?? {},
    sections: sections ?? currentConfig.sections ?? [],
  }

  await (prisma as any).wedding.update({
    where: { id: weddingId },
    data: { customConfig: updatedConfig },
  })

  revalidatePath(`/dashboard/weddings/${weddingId}/editor`)
  revalidatePath(`/${weddingId}`) // revalidate public page
  return { success: true }
}

export async function switchTemplateAction(weddingId: string, templateId: string): Promise<ActionResult> {
  const ctx = await requireReseller()

  const wedding = await (prisma as any).wedding.findFirst({
    where: { id: weddingId, ...weddingScope(ctx) },
    select: { id: true, paidAt: true },
  })
  if (!wedding) return { success: false, error: 'Wedding tidak ditemukan.' }

  const template = await (prisma as any).template.findFirst({
    where: { id: templateId },
    select: { id: true },
  })
  if (!template) return { success: false, error: 'Template tidak ditemukan.' }

  await (prisma as any).wedding.update({
    where: { id: weddingId },
    // Ganti template = desain ikut template baru; harga ikut template baru selama belum lunas
    data: {
      templateId,
      customConfig: {},
      ...(wedding.paidAt ? {} : { price: await priceForTemplate(ctx.resellerId, templateId, ctx) }),
    },
  })

  revalidatePath('/dashboard/weddings')
  revalidatePath(`/dashboard/weddings/${weddingId}`)
  return { success: true }
}

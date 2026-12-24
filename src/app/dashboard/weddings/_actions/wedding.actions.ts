'use server'
/**
 * Server Actions — Wedding CRUD
 * Tenant-safe via requireReseller() + tenant-scoped Prisma.
 */
import { z } from 'zod'
import { requireReseller, weddingScope } from '@/lib/reseller-guard'
import { priceForTemplate } from '@/application/queries/wedding.queries'
import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { autoMeta, invitationPath, slugCandidates, slugify } from '@/lib/wedding-meta'
import { eventKindOf, joinNames } from '@/lib/event-kinds'
import { notifyAdmin, rupiah } from '@/lib/telegram'

const CreateWeddingSchema = z.object({
  // Acara satu orang (ulang tahun, khitan, aqiqah, …) tidak memakai nama kedua
  brideName: z.string().trim().default(''),
  groomName: z.string().trim().min(2, 'Nama wajib diisi'),
  slug: z.string().min(3, 'Slug minimal 3 karakter').regex(/^[a-z0-9-]+$/, 'Slug hanya huruf kecil, angka, dan dash'),
  templateId: z.string().min(1, 'Pilih template'),
  timezone: z.string().default('Asia/Jakarta'),
})

const UpdateWeddingSchema = z.object({
  brideName: z.string().optional(),
  groomName: z.string().min(2).optional(),
  slug: z.string().min(3).regex(/^[a-z0-9-]+$/).optional(),
  timezone: z.string().optional(),
})

interface ActionResult {
  success: boolean
  error?: string
  id?: string
}

export async function createWeddingAction(formData: FormData): Promise<ActionResult> {
  const ctx = await requireReseller()

  const parsed = CreateWeddingSchema.safeParse({
    brideName: formData.get('brideName') ?? '',
    groomName: formData.get('groomName'),
    slug: formData.get('slug'),
    templateId: formData.get('templateId'),
    timezone: formData.get('timezone') ?? 'Asia/Jakarta',
  })

  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? 'Input tidak valid.' }
  }

  const { brideName, groomName, slug, templateId, timezone } = parsed.data

  // Pemilik undangan: pelanggan membuat untuk dirinya sendiri, reseller memilih pelanggannya
  let customerId: string | null = null
  if (ctx.role === 'MEMBER') {
    customerId = ctx.userId
  } else if (ctx.role === 'RESELLER') {
    const picked = String(formData.get('customerId') ?? '')
    const customer = picked
      ? await (prisma as any).user.findFirst({
          where: { id: picked, tenantId: ctx.resellerId, role: 'MEMBER' },
          select: { id: true },
        })
      : null
    if (!customer) return { success: false, error: 'Pilih pelanggan untuk undangan ini.' }
    customerId = customer.id
  }

  // Check slug uniqueness
  const existing = await (prisma as any).wedding.findFirst({ where: { slug } })
  if (existing) return { success: false, error: 'Slug sudah digunakan. Pilih slug lain.' }

  // SEO & social sharing dibuat otomatis dari nama mempelai + jenis acara template
  const template = await (prisma as any).template.findFirst({ where: { id: templateId }, select: { name: true } })
  if (!eventKindOf(template?.name).single && brideName.length < 2) {
    return { success: false, error: 'Nama mempelai wanita wajib diisi.' }
  }

  const wedding = await (prisma as any).wedding.create({
    data: {
      resellerId: ctx.resellerId,
      customerId,
      brideName,
      groomName,
      slug,
      templateId,
      timezone,
      status: 'DRAFT',
      price: await priceForTemplate(ctx.resellerId, templateId, ctx),
      ...autoMeta(groomName, brideName, template?.name),
    },
  })

  notifyAdmin('💌 Undangan baru dibuat', [
    `Undangan: ${joinNames(groomName, brideName)}`,
    `Template: ${template?.name ?? '-'}`,
    `Harga: ${wedding.price > 0 ? rupiah(wedding.price) : 'Gratis'}`,
    `Oleh: ${ctx.role === 'MEMBER' ? 'pelanggan' : ctx.role === 'RESELLER' ? 'reseller' : 'admin'}`,
  ], '/admin/invitations')

  revalidatePath('/dashboard/weddings')
  return { success: true, id: wedding.id }
}

export async function updateWeddingAction(weddingId: string, formData: FormData): Promise<ActionResult> {
  const ctx = await requireReseller()

  // Verify ownership
  const wedding = await (prisma as any).wedding.findFirst({
    where: { id: weddingId, ...weddingScope(ctx) },
    select: { id: true, brideName: true, groomName: true, template: { select: { name: true } } },
  })
  if (!wedding) return { success: false, error: 'Wedding tidak ditemukan.' }

  const data: Record<string, unknown> = {}
  const fields = ['brideName', 'groomName', 'slug', 'timezone']
  for (const f of fields) {
    const val = formData.get(f)
    // brideName wajib non-null di DB; kosong = acara satu orang
    if (val !== null) data[f] = val === '' && f !== 'brideName' ? null : val
  }

  if (data.brideName === '' && !eventKindOf(wedding.template?.name).single) {
    return { success: false, error: 'Nama mempelai wanita wajib diisi.' }
  }

  // Re-validate slug uniqueness if changed
  if (data.slug) {
    const slugConflict = await (prisma as any).wedding.findFirst({
      where: { slug: data.slug as string, id: { not: weddingId } },
      select: { id: true },
    })
    if (slugConflict) return { success: false, error: 'Slug sudah digunakan.' }
  }

  // SEO & social sharing selalu mengikuti nama mempelai terbaru (tidak diisi manual)
  Object.assign(data, autoMeta(
    (data.groomName as string) || wedding.groomName,
    data.brideName !== undefined ? (data.brideName as string) : wedding.brideName,
    wedding.template?.name,
  ))

  await (prisma as any).wedding.update({
    where: { id: weddingId },
    data,
  })

  revalidatePath('/dashboard/weddings')
  revalidatePath(`/dashboard/weddings/${weddingId}`)
  return { success: true }
}

/**
 * Cek slug & rekomendasi slug yang belum terpakai di database.
 * `slug` kosong → hanya rekomendasi dari nama mempelai.
 */
export async function checkSlugAction(input: { groomName: string; brideName: string; slug?: string; excludeId?: string }): Promise<{
  slug: string
  available: boolean | null
  suggestions: string[]
}> {
  await requireReseller()
  const slug = slugify(input.slug ?? '')
  const candidates = slugCandidates(input.groomName, input.brideName)
  const all = [...new Set([slug, ...candidates].filter((s) => s.length >= 3))]
  if (!all.length) return { slug, available: null, suggestions: [] }

  const taken = await (prisma as any).wedding.findMany({
    where: { slug: { in: all }, ...(input.excludeId ? { id: { not: input.excludeId } } : {}) },
    select: { slug: true },
  })
  const used = new Set<string>(taken.map((t: { slug: string }) => t.slug))
  return {
    slug,
    available: slug.length >= 3 ? !used.has(slug) : null,
    suggestions: candidates.filter((c) => !used.has(c) && c !== slug).slice(0, 4),
  }
}

export async function deleteWeddingAction(weddingId: string): Promise<ActionResult> {
  const ctx = await requireReseller()
  const wedding = await (prisma as any).wedding.findFirst({
    where: { id: weddingId, ...weddingScope(ctx) },
    select: { id: true },
  })
  if (!wedding) return { success: false, error: 'Wedding tidak ditemukan.' }

  await (prisma as any).wedding.delete({ where: { id: weddingId } })
  revalidatePath('/dashboard/weddings')
  return { success: true }
}

export async function togglePublishAction(weddingId: string): Promise<ActionResult> {
  const ctx = await requireReseller()
  const wedding = await (prisma as any).wedding.findFirst({
    where: { id: weddingId, ...weddingScope(ctx) },
    select: { id: true, status: true, price: true, paidAt: true, slug: true, groomName: true, brideName: true },
  })
  if (!wedding) return { success: false, error: 'Wedding tidak ditemukan.' }

  // Bayar per undangan: undangan berbayar baru bisa terbit setelah pembayaran dikonfirmasi admin
  if (wedding.status !== 'PUBLISHED' && wedding.price > 0 && !wedding.paidAt) {
    return {
      success: false,
      error: `Undangan belum dibayar (Rp ${wedding.price.toLocaleString('id-ID')}). Hubungi admin AA Printech untuk konfirmasi pembayaran, lalu terbitkan lagi.`,
    }
  }

  const newStatus = wedding.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED'
  await (prisma as any).wedding.update({ where: { id: weddingId }, data: { status: newStatus } })
  if (newStatus === 'PUBLISHED') {
    notifyAdmin('🚀 Undangan terbit', [`Undangan: ${joinNames(wedding.groomName, wedding.brideName)}`], invitationPath(wedding.slug))
  }

  revalidatePath('/dashboard/weddings')
  return { success: true }
}

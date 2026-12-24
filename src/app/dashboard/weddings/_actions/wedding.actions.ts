'use server'
/**
 * Server Actions — Wedding CRUD
 * Tenant-safe via requireReseller() + tenant-scoped Prisma.
 */
import { z } from 'zod'
import { requireReseller, weddingScope } from '@/lib/reseller-guard'
import { invoiceFor } from '@/application/queries/wedding.queries'
import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { autoMeta, invitationPath, slugCandidates, slugify } from '@/lib/wedding-meta'
import { eventKindOf, joinNames } from '@/lib/event-kinds'
import { notifyAdmin, rupiah } from '@/lib/telegram'
import { TRANSFER_PROVIDER } from '@/lib/bank-transfer.shared'
import { logActivity, logWeddingActivity, weddingNames } from '@/lib/activity'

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
      ? await prisma.user.findFirst({
          where: { id: picked, tenantId: ctx.resellerId, role: 'MEMBER' },
          select: { id: true },
        })
      : null
    if (!customer) return { success: false, error: 'Pilih pelanggan untuk undangan ini.' }
    customerId = customer.id
  }

  // Check slug uniqueness
  const existing = await prisma.wedding.findFirst({ where: { slug } })
  if (existing) return { success: false, error: 'Slug sudah digunakan. Pilih slug lain.' }

  // SEO & social sharing dibuat otomatis dari nama mempelai + jenis acara template
  const template = await prisma.template.findFirst({ where: { id: templateId }, select: { name: true } })
  if (!eventKindOf(template?.name).single && brideName.length < 2) {
    return { success: false, error: 'Nama mempelai wanita wajib diisi.' }
  }

  const wedding = await prisma.wedding.create({
    data: {
      resellerId: ctx.resellerId,
      customerId,
      brideName,
      groomName,
      slug,
      templateId,
      timezone,
      status: 'DRAFT',
      ...(await invoiceFor(ctx.resellerId, templateId, customerId)),
      ...autoMeta(groomName, brideName, template?.name),
    },
  })

  await logWeddingActivity('wedding.created', wedding.id, `Template ${template?.name ?? '-'}`)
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
  const wedding = await prisma.wedding.findFirst({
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
    const slugConflict = await prisma.wedding.findFirst({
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

  await prisma.wedding.update({
    where: { id: weddingId },
    data,
  })
  await logWeddingActivity('wedding.updated', weddingId)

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

  const taken = await prisma.wedding.findMany({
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
  const wedding = await prisma.wedding.findFirst({
    where: { id: weddingId, ...weddingScope(ctx) },
    select: { id: true, paidAt: true, status: true },
  })
  if (!wedding) return { success: false, error: 'Wedding tidak ditemukan.' }

  // Pelanggan: yang sudah dibayar atau terbit hanya bisa dihapus lewat admin
  const customer = ctx.role === 'MEMBER'
  if (customer) {
    if (wedding.paidAt) return { success: false, error: 'Undangan yang sudah dibayar tidak bisa dihapus. Hubungi admin bila perlu.' }
    if (wedding.status === 'PUBLISHED') return { success: false, error: 'Undangan yang sudah publish tidak bisa dihapus. Hubungi admin bila perlu.' }
    const reviewing = await prisma.payment.findFirst({
      where: { provider: TRANSFER_PROVIDER, status: 'PENDING', externalId: { startsWith: `TRF-${weddingId}-` } },
      select: { id: true },
    })
    if (reviewing) return { success: false, error: 'Bukti bayar undangan ini sedang diperiksa, jadi belum bisa dihapus.' }
  }

  const names = await weddingNames(weddingId)
  // Syarat diulang: pembayaran bisa masuk bersamaan dengan penghapusan
  const { count } = await prisma.wedding.deleteMany({
    where: { id: weddingId, ...(customer ? { paidAt: null, status: { not: 'PUBLISHED' } } : {}) },
  })
  if (!count) return { success: false, error: 'Status undangan baru saja berubah. Muat ulang halaman, lalu coba lagi.' }
  await logActivity('wedding.deleted', names)
  revalidatePath('/dashboard/weddings')
  return { success: true }
}

export async function setPublishedAction(weddingId: string, publish: boolean): Promise<ActionResult> {
  const ctx = await requireReseller()
  const wedding = await prisma.wedding.findFirst({
    where: { id: weddingId, ...weddingScope(ctx) },
    select: { id: true, status: true, price: true, paidAt: true, publishedAt: true, slug: true, groomName: true, brideName: true },
  })
  if (!wedding) return { success: false, error: 'Wedding tidak ditemukan.' }
  if ((wedding.status === 'PUBLISHED') === publish) return { success: true }

  if (ctx.role === 'MEMBER') {
    if (!publish) return { success: false, error: 'Undangan yang sudah publish tidak bisa di-unpublish sendiri. Hubungi admin bila perlu.' }
    if (wedding.status === 'ARCHIVED') return { success: false, error: 'Undangan ini dinonaktifkan admin. Hubungi admin untuk mengaktifkannya lagi.' }
  }

  // Bayar per undangan: undangan berbayar baru bisa terbit setelah pembayaran dikonfirmasi admin
  if (publish && wedding.price > 0 && !wedding.paidAt) {
    return {
      success: false,
      error: `Undangan belum dibayar (Rp ${wedding.price.toLocaleString('id-ID')}). Hubungi admin AA Printech untuk konfirmasi pembayaran, lalu terbitkan lagi.`,
    }
  }

  // Syarat status, harga & paidAt: batal bila berubah bersamaan (klik ganda, ganti template)
  const { count } = await prisma.wedding.updateMany({
    where: { id: weddingId, status: wedding.status, price: wedding.price, paidAt: wedding.paidAt },
    data: publish ? { status: 'PUBLISHED', publishedAt: wedding.publishedAt ?? new Date() } : { status: 'DRAFT' },
  })
  if (!count) return { success: false, error: 'Status undangan baru saja berubah. Muat ulang halaman, lalu coba lagi.' }
  await logWeddingActivity(publish ? 'wedding.published' : 'wedding.unpublished', weddingId)
  if (publish) {
    notifyAdmin('🚀 Undangan terbit', [`Undangan: ${joinNames(wedding.groomName, wedding.brideName)}`], invitationPath(wedding.slug))
  }

  revalidatePath('/dashboard/weddings')
  return { success: true }
}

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
import { NAMES_LOCKED, SLUG_LOCKED, namesLocked, restricted, slugLocked } from '@/lib/invitation-lock'
import { TIMEZONES } from '@/lib/event-time'
import { findFilter } from '@/lib/story-filters'
import { lockWedding } from '@/lib/commission'
import { featureTerms, newFeature } from '@/lib/features'
import { FEATURE_KEYS, billOf, featureName, type FeatureKey } from '@/lib/features.shared'

const CreateWeddingSchema = z.object({
  // Acara satu orang (ulang tahun, khitan, aqiqah, …) tidak memakai nama kedua
  brideName: z.string().trim().default(''),
  groomName: z.string().trim().min(2, 'Nama wajib diisi'),
  slug: z.string().min(3, 'Slug minimal 3 karakter').regex(/^[a-z0-9-]+$/, 'Slug hanya huruf kecil, angka, dan dash'),
  templateId: z.string().min(1, 'Pilih template'),
  timezone: z.string().default('Asia/Jakarta'),
  features: z.array(z.enum(FEATURE_KEYS, 'Fitur tidak dikenal.')).transform((keys) => [...new Set(keys)]),
})

const UpdateWeddingSchema = z.object({
  brideName: z.string().trim().optional(),
  groomName: z.string().trim().min(2, 'Nama wajib diisi').optional(),
  slug: z.string().min(3, 'Slug minimal 3 karakter').regex(/^[a-z0-9-]+$/, 'Slug hanya huruf kecil, angka, dan dash').optional(),
  timezone: z.enum(TIMEZONES.map((t) => t.value) as [string, ...string[]]).optional(),
})

/** Fitur yang sudah dibayar pelanggan, bukan yang gratis */
const PAID_FEATURE = { paidAt: { not: null }, price: { gt: 0 } }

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
    features: formData.getAll('features'),
  })

  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? 'Input tidak valid.' }
  }

  const { brideName, groomName, slug, templateId, timezone, features } = parsed.data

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
  const template = await prisma.template.findFirst({ where: { id: templateId, ...(restricted(ctx.role) ? { active: true } : {}) }, select: { name: true } })
  if (!template) return { success: false, error: 'Template ini tidak tersedia lagi. Pilih template lain.' }
  if (!eventKindOf(template.name).single && brideName.length < 2) {
    return { success: false, error: 'Nama mempelai wanita wajib diisi.' }
  }

  const terms = await featureTerms(ctx.resellerId, Boolean(customerId))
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
      features: { create: features.map((key) => newFeature(key, terms.prices[key], terms.percent)) },
    },
    include: { features: true },
  })
  const { due } = billOf(wedding)

  await logWeddingActivity('wedding.created', wedding.id, `Template ${template?.name ?? '-'}`)
  notifyAdmin('💌 Undangan baru dibuat', [
    `Undangan: ${joinNames(groomName, brideName)}`,
    `Template: ${template?.name ?? '-'}`,
    features.length > 0 && `Fitur: ${features.map(featureName).join(', ')}`,
    `Harga: ${due > 0 ? rupiah(due) : 'Gratis'}`,
    `Oleh: ${ctx.role === 'MEMBER' ? 'pelanggan' : ctx.role === 'RESELLER' ? 'reseller' : 'admin'}`,
  ], '/admin/invitations')

  revalidatePath('/dashboard/weddings')
  return { success: true, id: wedding.id }
}

export async function updateWeddingAction(weddingId: string, formData: FormData): Promise<ActionResult> {
  const ctx = await requireReseller()

  // Verify ownership
  const wedding = await prisma.wedding.findFirst({
    where: { id: String(weddingId), ...weddingScope(ctx) },
    select: { id: true, slug: true, brideName: true, groomName: true, status: true, paidAt: true, publishedAt: true, template: { select: { name: true } } },
  })
  if (!wedding) return { success: false, error: 'Wedding tidak ditemukan.' }

  const parsed = UpdateWeddingSchema.safeParse(
    Object.fromEntries(['brideName', 'groomName', 'slug', 'timezone'].flatMap((f) => (formData.has(f) ? [[f, formData.get(f)]] : []))),
  )
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? 'Input tidak valid.' }
  const data = parsed.data

  if (data.brideName === '' && !eventKindOf(wedding.template?.name).single) {
    return { success: false, error: 'Nama mempelai wanita wajib diisi.' }
  }

  const groomName = data.groomName ?? wedding.groomName
  const brideName = data.brideName ?? wedding.brideName
  const renamed = groomName !== wedding.groomName || brideName !== wedding.brideName
  const moved = data.slug !== undefined && data.slug !== wedding.slug
  if (restricted(ctx.role)) {
    if (renamed && namesLocked(wedding)) return { success: false, error: NAMES_LOCKED }
    if (moved && slugLocked(wedding)) return { success: false, error: SLUG_LOCKED }
  }

  // Undangan yang dihapus tetap memegang slug-nya, jadi deletedAt tidak disaring
  if (moved && await prisma.wedding.findFirst({ where: { slug: data.slug, id: { not: wedding.id }, deletedAt: undefined }, select: { id: true } })) {
    return { success: false, error: 'Slug sudah digunakan.' }
  }

  // Syarat status diulang: pembayaran atau penerbitan bisa terjadi bersamaan
  const { count } = await prisma.wedding.updateMany({
    where: { id: wedding.id, status: wedding.status, paidAt: wedding.paidAt, publishedAt: wedding.publishedAt },
    // SEO & social sharing selalu mengikuti nama mempelai terbaru (tidak diisi manual)
    data: { ...data, ...autoMeta(groomName, brideName, wedding.template?.name) },
  })
  if (!count) return { success: false, error: 'Status undangan baru saja berubah. Muat ulang halaman, lalu coba lagi.' }
  await logWeddingActivity('wedding.updated', wedding.id, [
    renamed && `sebelumnya ${joinNames(wedding.groomName, wedding.brideName)}`,
    moved && `alamat /${wedding.slug} menjadi /${data.slug}`,
  ].filter(Boolean).join(', '))

  revalidatePath('/dashboard/weddings')
  revalidatePath(`/dashboard/weddings/${wedding.id}`)
  return { success: true }
}

/**
 * Fitur tambahan yang dipilih, dengan harga saat dipilih. Yang sudah aktif tetap ada walau tidak ikut dikirim.
 * Boleh diubah kapan saja: setelah undangannya lunas atau terbit, yang ditagih hanya tambahannya.
 */
export async function updateFeaturesAction(weddingId: string, keys: FeatureKey[]): Promise<ActionResult> {
  const ctx = await requireReseller()
  const parsed = CreateWeddingSchema.shape.features.safeParse(keys)
  if (!parsed.success) return { success: false, error: 'Fitur tidak dikenal.' }
  const wedding = await prisma.wedding.findFirst({
    where: { id: String(weddingId), ...weddingScope(ctx) },
    select: { id: true, resellerId: true, customerId: true, features: true },
  })
  if (!wedding) return { success: false, error: 'Undangan tidak ditemukan.' }

  const before = wedding.features.map((f) => f.feature)
  const added = parsed.data.filter((key) => !before.includes(key))
  const removed = wedding.features.filter((f) => !f.paidAt && !parsed.data.some((key) => key === f.feature)).map((f) => f.feature)
  if (!added.length && !removed.length) return { success: true }

  // Bukti bayar yang sedang diperiksa dibuat untuk tagihan lama
  const reviewing = await prisma.payment.findFirst({
    where: { provider: TRANSFER_PROVIDER, status: 'PENDING', externalId: { startsWith: `TRF-${wedding.id}-` } },
    select: { id: true },
  })
  if (reviewing) return { success: false, error: 'Bukti bayar undangan ini sedang diperiksa. Fitur bisa diubah setelah pemeriksaan selesai.' }

  const { prices, percent } = await featureTerms(wedding.resellerId, Boolean(wedding.customerId))
  await prisma.$transaction(async (tx) => {
    await lockWedding(tx, wedding.id)
    // Syarat paidAt: pembayaran bisa masuk bersamaan
    await tx.weddingFeature.deleteMany({ where: { weddingId: wedding.id, feature: { in: removed }, paidAt: null } })
    await tx.weddingFeature.createMany({ data: added.map((key) => ({ weddingId: wedding.id, ...newFeature(key, prices[key], percent) })), skipDuplicates: true })
  })
  await logWeddingActivity('wedding.features', wedding.id, [
    added.length > 0 && `menambah ${added.map(featureName).join(', ')}`,
    removed.length > 0 && `melepas ${removed.map(featureName).join(', ')}`,
  ].filter(Boolean).join(', '))
  revalidatePath('/dashboard/weddings')
  revalidatePath(`/dashboard/weddings/${wedding.id}`, 'layout')
  return { success: true }
}

/** Desain Filter Selfie di undangan; null mematikannya. Boleh diganti kapan saja, termasuk setelah terbit. */
export async function updateSelfieFilterAction(weddingId: string, design: string | null): Promise<ActionResult> {
  const ctx = await requireReseller()
  const filter = design === null ? null : findFilter(String(design))
  if (filter === undefined) return { success: false, error: 'Pilih desain filter.' }

  const { count } = await prisma.wedding.updateMany({
    where: { id: String(weddingId), ...weddingScope(ctx) },
    data: { selfieFilter: filter?.slug ?? null },
  })
  if (!count) return { success: false, error: 'Undangan tidak ditemukan.' }
  await logWeddingActivity('wedding.filter', String(weddingId), filter ? `Desain ${filter.name}` : 'Dimatikan')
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
    select: { id: true, paidAt: true, status: true, features: { where: PAID_FEATURE, select: { feature: true } } },
  })
  if (!wedding) return { success: false, error: 'Wedding tidak ditemukan.' }

  // Pelanggan & reseller: yang sudah dibayar atau terbit hanya bisa dihapus lewat admin
  const locked = restricted(ctx.role)
  if (locked) {
    if (wedding.paidAt || wedding.features.length) return { success: false, error: 'Undangan yang sudah dibayar tidak bisa dihapus. Hubungi admin bila perlu.' }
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
    where: { id: weddingId, ...(locked ? { paidAt: null, status: { not: 'PUBLISHED' }, features: { none: PAID_FEATURE } } : {}) },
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

  if (restricted(ctx.role)) {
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

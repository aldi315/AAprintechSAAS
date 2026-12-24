'use server'
/**
 * Server Actions — Tenant Settings (profil bisnis + tampilan Homepage Katalog)
 */
import { z } from 'zod'
import { requireTenantManager } from '@/lib/reseller-guard'
import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { isLogoUrl, isReservedSlug, STORE_LAYOUTS, type StoreLayout } from '@/lib/reseller-store'
import { sniffImage, PHOTO_MIMES } from '@/lib/image-sniff'
import { saveFile } from '@/infrastructure/storage/files'
import { logActivity } from '@/lib/activity'

const MAX_LOGO_SIZE = 2 * 1024 * 1024 // 2MB

const UpdateSettingsSchema = z.object({
  businessName: z.string().trim().min(2, 'Nama bisnis minimal 2 karakter').max(100),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, 'Slug minimal 3 karakter')
    .max(60, 'Slug maksimal 60 karakter')
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Slug hanya boleh huruf kecil, angka, dan tanda hubung (tidak di awal/akhir).')
    .refine((v) => !isReservedSlug(v), 'Slug ini dipakai sistem. Pilih slug lain.'),
  tagline: z.string().trim().max(160, 'Deskripsi maksimal 160 karakter').default(''),
  logoUrl: z
    .string()
    .trim()
    .max(1000)
    .refine((v) => !v || isLogoUrl(v), 'Logo tidak valid. Unggah ulang logo Anda.')
    .default(''),
  primaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Warna tidak valid').default('#B8860B'),
  layout: z
    .string()
    .refine((v): v is StoreLayout => STORE_LAYOUTS.some((l) => l.key === v), 'Desain tidak valid')
    .default('klasik'),
  showPrices: z.boolean().default(true),
})

interface ActionResult { success: boolean; error?: string }

export async function updateResellerSettingsAction(formData: FormData): Promise<ActionResult> {
  const ctx = await requireTenantManager()

  const parsed = UpdateSettingsSchema.safeParse({
    businessName: formData.get('businessName'),
    slug: formData.get('slug') ?? '',
    tagline: formData.get('tagline') ?? '',
    logoUrl: formData.get('logoUrl') ?? '',
    primaryColor: formData.get('primaryColor') ?? '#B8860B',
    layout: formData.get('layout') ?? 'klasik',
    showPrices: formData.get('showPrices') !== 'false',
  })

  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? 'Input tidak valid.' }
  }
  const { businessName, slug, tagline, logoUrl, primaryColor, layout, showPrices } = parsed.data

  const tenant = await prisma.reseller.findFirst({
    where: { id: ctx.resellerId },
    select: { slug: true, settings: true },
  })
  if (!tenant) return { success: false, error: 'Tenant tidak ditemukan.' }
  const settings = tenant.settings && typeof tenant.settings === 'object' ? tenant.settings : {}

  if (slug !== tenant.slug) {
    // Slug unik di seluruh reseller, termasuk akun yang sudah dihapus (kolom slug @unique)
    const taken = await prisma.reseller.findFirst({
      where: { slug, deletedAt: undefined, NOT: { id: ctx.resellerId } },
      select: { id: true },
    })
    if (taken) return { success: false, error: `Slug "${slug}" sudah dipakai. Pilih slug lain.` }
  }

  try {
    await prisma.reseller.update({
      where: { id: ctx.resellerId },
      data: {
        businessName,
        slug,
        settings: { ...settings, store: { tagline, logoUrl, primaryColor, layout, showPrices } },
      },
    })
  } catch (error) {
    // Bentrok bersamaan dengan reseller lain yang menyimpan slug yang sama
    if ((error as { code?: string })?.code === 'P2002') {
      return { success: false, error: `Slug "${slug}" sudah dipakai. Pilih slug lain.` }
    }
    throw error
  }

  await logActivity('store.updated', slug !== tenant.slug ? `${businessName} · alamat ${tenant.slug} menjadi ${slug}` : businessName)
  revalidatePath('/dashboard/settings')
  revalidatePath('/dashboard')
  revalidatePath(`/${tenant.slug}`)
  if (slug !== tenant.slug) revalidatePath(`/${slug}`)
  return { success: true }
}

/** Unggah logo Homepage Katalog. Mengembalikan URL; logo baru tersimpan saat form disimpan. */
export async function uploadStoreLogoAction(formData: FormData): Promise<ActionResult & { url?: string }> {
  await requireTenantManager()
  try {
    const file = formData.get('file') as File | null
    if (!file || typeof file === 'string') return { success: false, error: 'File tidak ditemukan.' }
    if (file.size > MAX_LOGO_SIZE) return { success: false, error: 'Ukuran logo maksimal 2MB.' }

    const buffer = Buffer.from(await file.arrayBuffer())
    // Tipe & ekstensi diambil dari isi file, bukan dari nama kiriman browser
    const image = sniffImage(buffer)
    if (!image || !PHOTO_MIMES.includes(image.mime)) {
      return { success: false, error: 'Format logo tidak didukung. Gunakan PNG, JPG, WEBP, atau GIF.' }
    }
    const url = await saveFile(`logo-${Date.now()}-${Math.round(Math.random() * 1e9)}.${image.ext}`, buffer, image.mime)
    return { success: true, url }
  } catch (error) {
    console.error('Error uploading store logo:', error)
    return { success: false, error: 'Gagal mengunggah logo.' }
  }
}

export type SlugCheck = { ok: boolean; message: string }

/** Cek slug Homepage Katalog saat reseller mengetik (sebelum disimpan). */
export async function checkSlugAction(raw: string): Promise<SlugCheck> {
  const ctx = await requireTenantManager()
  const parsed = UpdateSettingsSchema.shape.slug.safeParse(raw)
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? 'Slug tidak valid.' }
  const taken = await prisma.reseller.findFirst({
    where: { slug: parsed.data, deletedAt: undefined, NOT: { id: ctx.resellerId } },
    select: { id: true },
  })
  return taken ? { ok: false, message: 'Slug sudah dipakai. Pilih slug lain.' } : { ok: true, message: 'Slug tersedia.' }
}

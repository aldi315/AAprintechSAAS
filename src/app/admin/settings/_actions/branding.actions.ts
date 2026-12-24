'use server'
/**
 * Server Actions — Ganti logo & favicon situs (Super Admin)
 */
import { revalidatePath } from 'next/cache'
import { requireSuperAdmin } from '@/lib/session'
import { prisma } from '@/lib/prisma'
import { saveFile } from '@/infrastructure/storage/files'
import { BRANDING_KEYS } from '@/lib/branding.shared'
import { sniffImage } from '@/lib/image-sniff'
import { logActivity } from '@/lib/activity'

interface ActionResult { success: boolean; error?: string }

type Kind = 'logo' | 'favicon'

const MAX_BYTES = 2 * 1024 * 1024

const ALLOWED: Record<Kind, Record<string, string>> = {
  logo: { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/svg+xml': 'svg' },
  favicon: {
    'image/png': 'png',
    'image/x-icon': 'ico',
    'image/vnd.microsoft.icon': 'ico',
    'image/svg+xml': 'svg',
  },
}

const LABEL: Record<Kind, string> = { logo: 'Logo', favicon: 'Favicon' }

export async function updateBrandingAction(kind: Kind, formData: FormData): Promise<ActionResult> {
  await requireSuperAdmin()

  const file = formData.get('file')
  if (!(file instanceof File) || file.size === 0) {
    return { success: false, error: `Pilih file ${LABEL[kind].toLowerCase()} terlebih dahulu.` }
  }
  const ext = ALLOWED[kind][file.type]
  if (!ext) {
    const formats = kind === 'logo' ? 'PNG, JPG, WebP, atau SVG' : 'ICO, PNG, atau SVG'
    return { success: false, error: `Format ${LABEL[kind].toLowerCase()} harus ${formats}.` }
  }
  if (file.size > MAX_BYTES) {
    return { success: false, error: `${LABEL[kind]} maksimal 2 MB.` }
  }

  const buffer = Buffer.from(await file.arrayBuffer())
  // Selain SVG, pastikan isi file benar-benar gambar sesuai tipenya
  if (ext !== 'svg') {
    const image = sniffImage(buffer)
    if (!image || ALLOWED[kind][image.mime] !== ext && !(ext === 'ico' && image.ext === 'ico')) {
      return { success: false, error: `File ${LABEL[kind].toLowerCase()} rusak atau bukan gambar.` }
    }
  }

  try {
    const url = await saveFile(`branding-${kind}-${Date.now()}.${ext}`, buffer, file.type)
    await prisma.siteSetting.upsert({
      where: { key: BRANDING_KEYS[kind] },
      create: { key: BRANDING_KEYS[kind], value: url },
      update: { value: url },
    })
  } catch (err) {
    console.error('[updateBrandingAction]', err)
    return { success: false, error: `${LABEL[kind]} gagal disimpan karena gangguan server.` }
  }

  await logActivity('settings.updated', LABEL[kind])
  // Logo & favicon dipakai di root layout, jadi semua halaman perlu dirender ulang
  revalidatePath('/', 'layout')
  return { success: true }
}

export async function resetBrandingAction(kind: Kind): Promise<ActionResult> {
  await requireSuperAdmin()
  await prisma.siteSetting.deleteMany({ where: { key: BRANDING_KEYS[kind] } })
  await logActivity('settings.updated', `${LABEL[kind]} dikembalikan ke bawaan`)
  revalidatePath('/', 'layout')
  return { success: true }
}

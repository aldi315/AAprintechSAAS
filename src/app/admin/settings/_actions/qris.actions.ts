'use server'
/**
 * Server Actions — QRIS untuk pembayaran manual (Super Admin)
 */
import { revalidatePath } from 'next/cache'
import { requireSuperAdmin } from '@/lib/session'
import { prisma } from '@/lib/prisma'
import { saveFile } from '@/infrastructure/storage/files'
import { sniffImage, PHOTO_MIMES } from '@/lib/image-sniff'
import { getQris, QRIS_KEY, type QrisSetting } from '@/lib/qris'
import { logActivity } from '@/lib/activity'

interface ActionResult { success: boolean; error?: string }

const MAX_BYTES = 5 * 1024 * 1024

async function save(setting: QrisSetting): Promise<ActionResult> {
  const value = JSON.stringify(setting)
  try {
    await prisma.siteSetting.upsert({ where: { key: QRIS_KEY }, create: { key: QRIS_KEY, value }, update: { value } })
  } catch (err) {
    console.error('[saveQris]', err)
    return { success: false, error: 'QRIS gagal disimpan karena gangguan server.' }
  }
  await logActivity('settings.updated', `QRIS ${setting.active ? 'aktif' : 'nonaktif'}`)
  revalidatePath('/admin/settings')
  revalidatePath('/dashboard', 'layout')
  return { success: true }
}

export async function setQrisActiveAction(active: boolean): Promise<ActionResult> {
  await requireSuperAdmin()
  return save({ ...(await getQris()), active: active === true })
}

export async function uploadQrisAction(formData: FormData): Promise<ActionResult> {
  await requireSuperAdmin()
  const file = formData.get('file')
  if (!(file instanceof File) || file.size === 0) return { success: false, error: 'Pilih gambar QRIS dulu.' }
  if (file.size > MAX_BYTES) return { success: false, error: 'Ukuran gambar QRIS maksimal 5MB.' }
  const buffer = Buffer.from(await file.arrayBuffer())
  const image = sniffImage(buffer)
  if (!image || !PHOTO_MIMES.includes(image.mime)) return { success: false, error: 'QRIS harus berupa gambar JPG, PNG, atau WEBP.' }
  try {
    // Mengganti gambar tidak ikut menyalakan QRIS yang sengaja dimatikan
    return await save({ ...(await getQris()), url: await saveFile(`qris-${Date.now()}.${image.ext}`, buffer, image.mime) })
  } catch (err) {
    console.error('[uploadQrisAction]', err)
    return { success: false, error: 'Gambar QRIS gagal diunggah karena gangguan server.' }
  }
}

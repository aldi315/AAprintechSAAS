'use server'

import { requireSuperAdmin } from '@/lib/session'
import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import path from 'path'
import { v4 as uuidv4 } from 'uuid'
import { deleteFile, saveFile, STORAGE_PROVIDER } from '@/infrastructure/storage/files'
import { removeMediaFile } from '@/infrastructure/storage/media'

export async function deleteMediaGlobal(mediaId: string) {
  await requireSuperAdmin()
  try {
    if (mediaId.startsWith('local-')) {
      const filename = mediaId.replace('local-', '')
      await deleteFile(filename)
      revalidatePath('/admin/media')
      return { success: true }
    }
    const media = await (prisma as any).media.findUnique({
      where: { id: mediaId }
    })

    if (!media) return { success: false, error: 'Media tidak ditemukan.' }

    // File fisik dihapus sesuai provider (Garage/lokal/Supabase lama); gagal hapus file tidak memblokir
    await removeMediaFile(media)

    await (prisma as any).media.delete({ where: { id: mediaId } })

    revalidatePath('/admin/media')
    return { success: true }
  } catch (err: any) {
    console.error('Delete Media Global Error:', err)
    return { success: false, error: 'Terjadi kesalahan sistem saat menghapus media.' }
  }
}

export async function uploadGlobalMediaAction(formData: FormData) {
  await requireSuperAdmin()
  try {
    const file = formData.get('file') as File | null
    const resellerId = formData.get('resellerId') as string | null

    if (!file) return { success: false, error: 'File tidak ditemukan.' }
    if (!resellerId) return { success: false, error: 'Reseller tidak dipilih.' }

    if (file.size > 5 * 1024 * 1024) return { success: false, error: 'Ukuran file maksimal 5MB.' }

    const reseller = await (prisma as any).reseller.findUnique({ where: { id: resellerId }, select: { slug: true } })
    if (!reseller) return { success: false, error: 'Reseller tidak ditemukan.' }

    const ext = path.extname(file.name) || (file.type === 'image/webp' ? '.webp' : '.jpg')
    // Bucket datar (tanpa folder): prefix slug reseller agar mudah ditelusuri
    const filename = `${reseller.slug}-global-${uuidv4()}${ext}`

    const fileUrl = await saveFile(filename, Buffer.from(await file.arrayBuffer()), file.type)

    await (prisma as any).media.create({
      data: {
        resellerId,
        provider: STORAGE_PROVIDER,
        fileUrl,
        fileType: file.type,
        size: file.size,
      }
    })

    revalidatePath('/admin/media')
    return { success: true }
  } catch (err: any) {
    console.error('Upload Global Error:', err)
    return { success: false, error: 'Terjadi kesalahan sistem saat mengunggah media.' }
  }
}

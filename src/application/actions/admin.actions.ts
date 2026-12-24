'use server'

import { requireSuperAdmin } from '@/lib/session'
import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { sniffMedia, sizeError, MEDIA_FORMAT_ERROR, MAX_AUDIO_SIZE } from '@/lib/audio-sniff'
import { mediaFilename } from '@/lib/media-name'
import { v4 as uuidv4 } from 'uuid'
import { deleteFile, saveFile, STORAGE_PROVIDER } from '@/infrastructure/storage/files'
import { removeMediaFile } from '@/infrastructure/storage/media'
import { logActivity } from '@/lib/activity'

export async function deleteMediaGlobal(mediaId: string) {
  await requireSuperAdmin()
  try {
    if (mediaId.startsWith('local-')) {
      const filename = mediaId.replace('local-', '')
      await deleteFile(filename)
      await logActivity('media.deleted', 'Lewat menu Media admin')
      revalidatePath('/admin/media')
      return { success: true }
    }
    const media = await prisma.media.findUnique({
      where: { id: mediaId }
    })

    if (!media) return { success: false, error: 'Media tidak ditemukan.' }

    // File fisik dihapus sesuai provider (Garage/lokal/Supabase lama); gagal hapus file tidak memblokir
    await removeMediaFile(media)

    await prisma.media.delete({ where: { id: mediaId } })
    await logActivity('media.deleted', 'Lewat menu Media admin')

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

    if (file.size > MAX_AUDIO_SIZE) return { success: false, error: 'Ukuran file maksimal 15MB.' }

    const reseller = await prisma.reseller.findUnique({ where: { id: resellerId }, select: { slug: true } })
    if (!reseller) return { success: false, error: 'Reseller tidak ditemukan.' }

    const buffer = Buffer.from(await file.arrayBuffer())
    const image = sniffMedia(buffer)
    if (!image) return { success: false, error: MEDIA_FORMAT_ERROR }
    const tooBig = sizeError(image.kind, file.size)
    if (tooBig) return { success: false, error: tooBig }
    // Bucket datar (tanpa folder): prefix slug reseller agar mudah ditelusuri
    const filename = mediaFilename(`${reseller.slug}-global`, file.name, uuidv4(), image.ext)

    const fileUrl = await saveFile(filename, buffer, image.mime)

    await prisma.media.create({
      data: {
        resellerId,
        provider: STORAGE_PROVIDER,
        fileUrl,
        fileType: image.mime,
        size: file.size,
      }
    })
    await logActivity('media.uploaded', 'Lewat menu Media admin')

    revalidatePath('/admin/media')
    return { success: true }
  } catch (err: any) {
    console.error('Upload Global Error:', err)
    return { success: false, error: 'Terjadi kesalahan sistem saat mengunggah media.' }
  }
}

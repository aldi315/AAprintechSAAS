'use server'

import { z } from 'zod'
import { requireReseller, weddingScope } from '@/lib/reseller-guard'
import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { saveFile, STORAGE_PROVIDER } from '@/infrastructure/storage/files'
import { removeMediaFile } from '@/infrastructure/storage/media'
import { mediaFilename } from '@/lib/media-name'
import { v4 as uuidv4 } from 'uuid'
import { sniffMedia, sizeError, MEDIA_FORMAT_ERROR, MAX_AUDIO_SIZE } from '@/lib/audio-sniff'
import { logActivity, logWeddingActivity } from '@/lib/activity'

interface ActionResult { success: boolean; error?: string; url?: string }

export async function uploadMediaAction(formData: FormData): Promise<ActionResult> {
  try {
    const ctx = await requireReseller()
    const file = formData.get('file') as File | null
    const weddingId = formData.get('weddingId') as string | null

    if (!file) return { success: false, error: 'File tidak ditemukan.' }
    if (!weddingId) return { success: false, error: 'Wedding tidak dipilih.' }
    
    if (file.size > MAX_AUDIO_SIZE) return { success: false, error: 'Ukuran file maksimal 15MB.' }
    const buffer = Buffer.from(await file.arrayBuffer())
    const image = sniffMedia(buffer)
    if (!image) return { success: false, error: MEDIA_FORMAT_ERROR }
    const wanted = formData.get('kind')
    if (wanted && wanted !== image.kind) {
      return { success: false, error: wanted === 'audio' ? 'File ini bukan lagu. Gunakan MP3, M4A, OGG, atau WAV.' : 'File ini bukan foto. Gunakan JPG, PNG, WEBP, atau GIF.' }
    }
    const tooBig = sizeError(image.kind, file.size)
    if (tooBig) return { success: false, error: tooBig }

    // Get Tenant Slug and Wedding Slug
    const [tenant, wedding] = await Promise.all([
      prisma.reseller.findUnique({ where: { id: ctx.resellerId }, select: { slug: true } }),
      prisma.wedding.findFirst({ where: { id: weddingId, ...weddingScope(ctx) }, select: { slug: true, customerId: true } })
    ])

    if (!tenant) return { success: false, error: 'Tenant tidak ditemukan.' }
    if (!wedding) return { success: false, error: 'Wedding tidak ditemukan atau tidak berhak diakses.' }

    // Bucket datar (tanpa folder): prefix slug tenant & undangan agar mudah ditelusuri
    const filename = mediaFilename(`${tenant.slug}-${wedding.slug}`, file.name, uuidv4(), image.ext)
    const publicUrl = await saveFile(filename, buffer, image.mime)

    // Save to Prisma
    await prisma.media.create({
      data: {
        resellerId: ctx.resellerId,
        // Media ikut pemilik undangan, supaya terlihat oleh pelanggan maupun resellernya
        customerId: wedding.customerId ?? null,
        weddingId: weddingId,
        provider: STORAGE_PROVIDER,
        fileUrl: publicUrl,
        fileType: image.mime,
        size: file.size,
      }
    })

    await logWeddingActivity('media.uploaded', weddingId)
    revalidatePath('/dashboard/media')
    return { success: true, url: publicUrl }
  } catch (err: any) {
    console.error('Upload Error:', err)
    return { success: false, error: 'Terjadi kesalahan sistem saat mengunggah media.' }
  }
}

export async function deleteMediaAction(mediaId: string): Promise<ActionResult> {
  try {
    const ctx = await requireReseller()
    
    const media = await prisma.media.findFirst({
      where: { id: mediaId, ...weddingScope(ctx) }
    })
    
    if (!media) return { success: false, error: 'Media tidak ditemukan.' }

    // File fisik dihapus sesuai provider (Garage/lokal/Supabase lama)
    const removed = await removeMediaFile(media)
    if (!removed && media.provider !== 'supabase') {
      return { success: false, error: 'Gagal menghapus file di storage.' }
    }

    // Hapus dari Prisma
    await prisma.media.delete({ where: { id: mediaId } })
    if (media.weddingId) await logWeddingActivity('media.deleted', media.weddingId)
    else await logActivity('media.deleted')

    revalidatePath('/dashboard/media')
    return { success: true }
  } catch (err: any) {
    console.error('Delete Media Error:', err)
    return { success: false, error: 'Terjadi kesalahan sistem saat menghapus media.' }
  }
}

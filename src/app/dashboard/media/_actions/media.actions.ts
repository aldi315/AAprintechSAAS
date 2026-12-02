'use server'

import { z } from 'zod'
import { requireReseller, weddingScope } from '@/lib/reseller-guard'
import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { saveFile, STORAGE_PROVIDER } from '@/infrastructure/storage/files'
import { removeMediaFile } from '@/infrastructure/storage/media'
import { v4 as uuidv4 } from 'uuid'
import path from 'path'

const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

interface ActionResult { success: boolean; error?: string }

export async function uploadMediaAction(formData: FormData): Promise<ActionResult> {
  try {
    const ctx = await requireReseller()
    const file = formData.get('file') as File | null
    const weddingId = formData.get('weddingId') as string | null

    if (!file) return { success: false, error: 'File tidak ditemukan.' }
    if (!weddingId) return { success: false, error: 'Wedding tidak dipilih.' }
    
    if (file.size > MAX_FILE_SIZE) return { success: false, error: 'Ukuran file maksimal 5MB.' }
    if (!ALLOWED_TYPES.includes(file.type)) return { success: false, error: 'Format file tidak diizinkan. Gunakan JPG, PNG, atau WEBP.' }

    // Get Tenant Slug and Wedding Slug
    const [tenant, wedding] = await Promise.all([
      (prisma as any).reseller.findUnique({ where: { id: ctx.resellerId }, select: { slug: true } }),
      (prisma as any).wedding.findFirst({ where: { id: weddingId, ...weddingScope(ctx) }, select: { slug: true, customerId: true } })
    ])

    if (!tenant) return { success: false, error: 'Tenant tidak ditemukan.' }
    if (!wedding) return { success: false, error: 'Wedding tidak ditemukan atau tidak berhak diakses.' }

    const ext = path.extname(file.name) || (file.type === 'image/webp' ? '.webp' : '.jpg')
    // Bucket datar (tanpa folder): prefix slug tenant & undangan agar mudah ditelusuri
    const filename = `${tenant.slug}-${wedding.slug}-${uuidv4()}${ext}`
    const publicUrl = await saveFile(filename, Buffer.from(await file.arrayBuffer()), file.type)

    // Save to Prisma
    await (prisma as any).media.create({
      data: {
        resellerId: ctx.resellerId,
        // Media ikut pemilik undangan, supaya terlihat oleh pelanggan maupun resellernya
        customerId: wedding.customerId ?? null,
        weddingId: weddingId,
        provider: STORAGE_PROVIDER,
        fileUrl: publicUrl,
        fileType: file.type,
        size: file.size,
      }
    })

    revalidatePath('/dashboard/media')
    return { success: true }
  } catch (err: any) {
    console.error('Upload Error:', err)
    return { success: false, error: 'Terjadi kesalahan sistem saat mengunggah media.' }
  }
}

export async function deleteMediaAction(mediaId: string): Promise<ActionResult> {
  try {
    const ctx = await requireReseller()
    
    const media = await (prisma as any).media.findFirst({
      where: { id: mediaId, ...weddingScope(ctx) }
    })
    
    if (!media) return { success: false, error: 'Media tidak ditemukan.' }

    // File fisik dihapus sesuai provider (Garage/lokal/Supabase lama)
    const removed = await removeMediaFile(media)
    if (!removed && media.provider !== 'supabase') {
      return { success: false, error: 'Gagal menghapus file di storage.' }
    }

    // Hapus dari Prisma
    await (prisma as any).media.delete({ where: { id: mediaId } })

    revalidatePath('/dashboard/media')
    return { success: true }
  } catch (err: any) {
    console.error('Delete Media Error:', err)
    return { success: false, error: 'Terjadi kesalahan sistem saat menghapus media.' }
  }
}

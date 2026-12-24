'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { requireSuperAdmin } from '@/lib/session'
import { logActivity } from '@/lib/activity'
import { templateSlug } from '@/lib/template-slug'
import { VideoDesignSchema, type VideoDesignInput } from '@/lib/video-design'

type Result = { success: true } | { success: false; error: string }

const refresh = () => {
  revalidatePath('/admin/video-designs')
  revalidatePath('/undangan-video', 'layout')
}

/** Tanpa `id` = desain baru. Alamat mengikuti nama, jadi nama harus unik. */
export async function saveVideoDesign(input: VideoDesignInput, id?: string): Promise<Result> {
  await requireSuperAdmin()
  const parsed = VideoDesignSchema.safeParse(input)
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message }
  const { description, ...rest } = parsed.data
  const slug = templateSlug(rest.name)
  if (!slug) return { success: false, error: 'Nama desain harus mengandung huruf atau angka.' }

  const data = { ...rest, slug, description: description || null }
  try {
    if (id) await prisma.videoDesign.update({ where: { id }, data })
    else await prisma.videoDesign.create({ data })
  } catch (err) {
    const code = (err as { code?: string }).code
    if (code === 'P2002') return { success: false, error: 'Nama ini sudah dipakai desain lain. Pakai nama yang berbeda.' }
    if (code === 'P2025') return { success: false, error: 'Desain ini sudah dihapus. Muat ulang halaman.' }
    console.error('[undangan-video] gagal menyimpan:', err)
    return { success: false, error: 'Desain gagal disimpan. Coba lagi.' }
  }
  await logActivity(id ? 'video.updated' : 'video.created', rest.name)
  refresh()
  return { success: true }
}

export async function deleteVideoDesign(id: string): Promise<Result> {
  await requireSuperAdmin()
  const design = await prisma.videoDesign.findUnique({ where: { id }, select: { name: true } })
  if (!design) return { success: false, error: 'Desain ini sudah dihapus. Muat ulang halaman.' }
  await prisma.videoDesign.deleteMany({ where: { id } })
  await logActivity('video.deleted', design.name)
  refresh()
  return { success: true }
}

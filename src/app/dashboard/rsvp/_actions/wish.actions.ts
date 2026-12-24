'use server'
/**
 * Hapus ucapan tamu (isi pesan dikosongkan). Konfirmasi kehadiran tetap tersimpan.
 */
import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { requireReseller, weddingScope } from '@/lib/reseller-guard'
import { requireSuperAdmin } from '@/lib/session'
import { logWeddingActivity } from '@/lib/activity'

type Result = { success: boolean; error?: string }

async function clearMessage(id: string, weddingWhere: Record<string, unknown>): Promise<Result> {
  const rsvp = await prisma.rSVP.findFirst({
    where: { id, wedding: weddingWhere },
    select: { id: true, guest: { select: { guestName: true } }, wedding: { select: { id: true, slug: true } } },
  })
  if (!rsvp) return { success: false, error: 'Ucapan tidak ditemukan.' }
  await prisma.rSVP.update({ where: { id }, data: { message: '' } })
  await logWeddingActivity('wish.deleted', rsvp.wedding.id, rsvp.guest?.guestName)
  revalidatePath(`/invitation/${rsvp.wedding.slug}`)
  return { success: true }
}

/** Pelanggan & reseller: hanya ucapan di undangan miliknya */
export async function deleteWishAction(id: string): Promise<Result> {
  const ctx = await requireReseller()
  const res = await clearMessage(id, weddingScope(ctx))
  if (res.success) revalidatePath('/dashboard/rsvp')
  return res
}

/** Admin: semua undangan */
export async function adminDeleteWishAction(id: string): Promise<Result> {
  await requireSuperAdmin()
  const res = await clearMessage(id, {})
  if (res.success) revalidatePath('/admin/invitations')
  return res
}

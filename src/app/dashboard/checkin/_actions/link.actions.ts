'use server'
/**
 * Server Actions — Tautan scan untuk resepsionis. Membuat ulang tautan mematikan yang lama.
 */
import { randomBytes } from 'crypto'
import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { requireReseller, weddingScope } from '@/lib/reseller-guard'
import { logWeddingActivity } from '@/lib/activity'

type Result = { success: boolean; error?: string }

async function ownWedding(weddingId: string) {
  const ctx = await requireReseller()
  return weddingId
    ? prisma.wedding.findFirst({ where: { id: String(weddingId), ...weddingScope(ctx) }, select: { id: true, features: { where: { feature: 'qr', paidAt: { not: null } }, select: { feature: true } } } })
    : null
}

export async function renewCheckInLinkAction(weddingId: string): Promise<Result> {
  const wedding = await ownWedding(weddingId)
  if (!wedding) return { success: false, error: 'Undangan tidak ditemukan.' }
  if (!wedding.features.length) return { success: false, error: 'QR Check-in belum aktif untuk undangan ini. Tambahkan di langkah Fitur, lalu selesaikan pembayarannya.' }
  const token = randomBytes(18).toString('base64url')
  await prisma.checkInLink.upsert({ where: { weddingId: wedding.id }, create: { weddingId: wedding.id, token }, update: { token } })
  await logWeddingActivity('checkin.enabled', wedding.id)
  revalidatePath('/dashboard/checkin')
  return { success: true }
}

/** Catatan tamu yang sudah datang tetap tersimpan. */
export async function disableCheckInLinkAction(weddingId: string): Promise<Result> {
  const wedding = await ownWedding(weddingId)
  if (!wedding) return { success: false, error: 'Undangan tidak ditemukan.' }
  const { count } = await prisma.checkInLink.deleteMany({ where: { weddingId: wedding.id } })
  if (count) await logWeddingActivity('checkin.disabled', wedding.id)
  revalidatePath('/dashboard/checkin')
  return { success: true }
}

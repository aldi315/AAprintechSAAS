/**
 * Ucapan & doa tamu untuk ditampilkan di undangan (publik).
 * Hanya nama, isi ucapan, status hadir, dan waktu — tanpa nomor HP / IP.
 */
import { prisma } from '@/lib/prisma'
import type { WishDTO } from '@/core/entities/invitation-render.entity'

export async function getPublicWishes(weddingId: string, take = 100): Promise<WishDTO[]> {
  const rows = await (prisma as any).rSVP.findMany({
    where: { weddingId, message: { not: '' }, NOT: { message: null } },
    orderBy: { createdAt: 'desc' },
    take,
    select: { id: true, message: true, attendance: true, createdAt: true, guest: { select: { guestName: true } } },
  })
  return rows.map((r: any) => ({
    id: r.id,
    name: r.guest?.guestName ?? 'Tamu',
    message: r.message,
    attendance: r.attendance,
    createdAt: r.createdAt.toISOString(),
  }))
}

/**
 * APPLICATION QUERIES — Buku tamu: tamu yang sudah dan belum datang.
 */
import type { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import type { FeatureKey } from '@/lib/features.shared'
import type { CheckInGuest, CheckInTotals } from '@/lib/check-in'

const guestSelect = {
  id: true,
  guestName: true,
  attendanceStatus: true,
  checkIn: true,
  rsvps: { select: { totalGuest: true }, orderBy: { updatedAt: 'desc' }, take: 1 },
} satisfies Prisma.InvitationGuestSelect

const toGuest = (g: Prisma.InvitationGuestGetPayload<{ select: typeof guestSelect }>): CheckInGuest => ({
  id: g.id,
  name: g.guestName,
  attendance: g.attendanceStatus,
  people: g.checkIn?.people ?? g.rsvps[0]?.totalGuest ?? 1,
  arrivedAt: g.checkIn?.arrivedAt.toISOString() ?? null,
})

/** Fitur QR Check-in sudah lunas */
export const QR_ACTIVE = { some: { feature: 'qr' satisfies FeatureKey, paidAt: { not: null } } }

/** Undangan dari tautan resepsionis. Tautan hanya berlaku selama undangannya terbit dan QR Check-in dibeli. */
export async function getCheckInWedding(token: string) {
  const link = token ? await prisma.checkInLink.findUnique({ where: { token }, select: { weddingId: true } }) : null
  return link && prisma.wedding.findFirst({
    where: { id: link.weddingId, status: 'PUBLISHED', features: QR_ACTIVE },
    select: { id: true, groomName: true, brideName: true, timezone: true },
  })
}

export async function findCheckInGuest(weddingId: string, by: { id: string } | { guestCode: string }): Promise<CheckInGuest | null> {
  const guest = await prisma.invitationGuest.findFirst({ where: { weddingId, ...by }, select: guestSelect })
  return guest && toGuest(guest)
}

export async function getCheckInTotals(weddingId: string): Promise<CheckInTotals> {
  const [guests, sum] = await Promise.all([
    prisma.invitationGuest.count({ where: { weddingId } }),
    prisma.checkIn.aggregate({ where: { guest: { weddingId } }, _count: true, _sum: { people: true } }),
  ])
  return { guests, arrived: sum._count, people: sum._sum.people ?? 0 }
}

export async function listCheckInGuests(
  weddingId: string,
  { search = '', arrived, page = 1, perPage = 50 }: { search?: string; arrived?: boolean; page?: number; perPage?: number },
): Promise<{ items: CheckInGuest[]; total: number; totalPages: number }> {
  const where: Prisma.InvitationGuestWhereInput = {
    weddingId,
    ...(search ? { guestName: { contains: search, mode: 'insensitive' } } : {}),
    ...(arrived === undefined ? {} : { checkIn: arrived ? { isNot: null } : { is: null } }),
  }
  const [rows, total] = await Promise.all([
    prisma.invitationGuest.findMany({
      where,
      select: guestSelect,
      // Yang baru datang di atas; id memastikan urutan antarhalaman tidak berubah
      orderBy: arrived ? [{ checkIn: { arrivedAt: 'desc' } }, { id: 'asc' }] : [{ guestName: 'asc' }, { id: 'asc' }],
      skip: (page - 1) * perPage,
      take: perPage,
    }),
    prisma.invitationGuest.count({ where }),
  ])
  return { items: rows.map(toGuest), total, totalPages: Math.ceil(total / perPage) }
}

export const getCheckInToken = async (weddingId: string) =>
  (await prisma.checkInLink.findUnique({ where: { weddingId }, select: { token: true } }))?.token ?? null

/** Tamu ini mendapat QR di undangannya: buku tamu aktif dan kodenya memang ada di daftar tamu. */
export async function guestForQr(weddingId: string, guestCode: string | undefined): Promise<{ name: string; code: string } | null> {
  if (typeof guestCode !== 'string' || !guestCode) return null
  try {
    if (!(await getCheckInToken(weddingId))) return null
    const guest = await prisma.invitationGuest.findFirst({ where: { weddingId, guestCode, wedding: { features: QR_ACTIVE } }, select: { guestName: true, guestCode: true } })
    return guest && { name: guest.guestName, code: guest.guestCode }
  } catch (err) {
    // Undangan harus tetap terbuka walaupun QR-nya gagal dibaca
    console.error('[guestForQr]', err)
    return null
  }
}

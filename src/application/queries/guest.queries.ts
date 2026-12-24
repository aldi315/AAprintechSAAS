import { invitationPath } from '@/lib/wedding-meta'
/**
 * APPLICATION QUERIES — Guest & RSVP Queries (reseller-scoped)
 */
import type { WeddingScope } from '@/lib/reseller-guard'
import { isExpired } from '@/lib/active-period'
import { siteUrl } from '@/lib/site-url'
import { joinNames } from '@/lib/event-kinds'
import { fillMessage, messagePresets } from '@/lib/guest-message'
import { prisma } from '@/lib/prisma'

/** Kolom yang menentukan apakah tamu bisa membuka undangan */
const openSelect = { status: true, price: true, publishedAt: true, extendedUntil: true, events: { select: { startTime: true, endTime: true } } } as const

export interface GuestListItem {
  id: string
  guestName: string
  guestCode: string
  phone: string | null
  attendanceStatus: string
  weddingSlug: string
  invitationUrl: string
  /** Teks pengantar yang sudah berisi nama & tautan tamu ini */
  message: string
  sentAt: string | null
  /** Undangan sudah terbit dan masih aktif, jadi tautannya bisa dibuka tamu */
  canSend: boolean
}

export interface RsvpListItem {
  id: string
  guestName: string
  attendance: string
  totalGuest: number
  message: string
  weddingTitle: string
  weddingSlug: string
  timezone: string
  createdAt: string
  updatedAt: string
}

export interface RsvpStats {
  total: number
  attending: number
  notAttending: number
  maybe: number
  totalExpectedGuests: number
}

const messageOf = (w: { guestMessage: string | null; groomName: string; brideName: string }) =>
  w.guestMessage ?? messagePresets(joinNames(w.groomName, w.brideName))[0].text

export async function getGuestsByReseller(
  scope: WeddingScope,
  page = 1,
  perPage = 20,
  search = '',
  weddingId?: string,
  unsentOnly = false,
): Promise<{ items: GuestListItem[]; total: number; totalPages: number }> {
  const skip = (page - 1) * perPage
  const where: any = {
    wedding: scope,
    ...(weddingId ? { weddingId } : {}),
    ...(unsentOnly ? { sentAt: null } : {}),
    ...(search ? {
      OR: [
        { guestName: { contains: search, mode: 'insensitive' } },
        { guestCode: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search } },
      ],
    } : {}),
  }

  const [guests, total] = await Promise.all([
    prisma.invitationGuest.findMany({
      where,
      skip,
      take: perPage,
      orderBy: { createdAt: 'desc' },
      include: { wedding: { select: { slug: true, guestMessage: true, groomName: true, brideName: true, ...openSelect } } },
    }),
    prisma.invitationGuest.count({ where }),
  ])

  return {
    items: guests.map((g) => {
      const invitationUrl = `${siteUrl()}${invitationPath(g.wedding.slug)}?to=${encodeURIComponent(g.guestName)}&code=${g.guestCode}`
      return {
        id: g.id,
        guestName: g.guestName,
        guestCode: g.guestCode,
        phone: g.phone,
        attendanceStatus: g.attendanceStatus,
        weddingSlug: g.wedding.slug,
        invitationUrl,
        message: fillMessage(messageOf(g.wedding), g.guestName, invitationUrl),
        sentAt: g.sentAt?.toISOString() ?? null,
        canSend: g.wedding.status === 'PUBLISHED' && !isExpired(g.wedding),
      }
    }),
    total,
    totalPages: Math.ceil(total / perPage),
  }
}

export async function getGuestCounts(scope: WeddingScope, weddingId?: string): Promise<{ total: number; unsent: number }> {
  const where = { wedding: scope, ...(weddingId ? { weddingId } : {}) }
  const [total, unsent] = await Promise.all([
    prisma.invitationGuest.count({ where }),
    prisma.invitationGuest.count({ where: { ...where, sentAt: null } }),
  ])
  return { total, unsent }
}

/** Undangan yang dipilih di halaman Tamu, beserta teks pengantarnya. */
export async function getGuestWedding(scope: WeddingScope, weddingId: string) {
  const w = await prisma.wedding.findFirst({
    where: { id: weddingId, ...scope },
    select: { id: true, guestMessage: true, groomName: true, brideName: true, ...openSelect },
  })
  return w && { id: w.id, status: w.status, expired: isExpired(w), message: messageOf(w), hosts: joinNames(w.groomName, w.brideName) }
}

export async function getRsvpsByReseller(
  scope: WeddingScope,
  filter: 'ALL' | 'ATTENDING' | 'NOT_ATTENDING' | 'MAYBE' = 'ALL',
  page = 1,
  perPage = 20,
  search = '',
): Promise<{ items: RsvpListItem[]; total: number; totalPages: number; stats: RsvpStats }> {
  const skip = (page - 1) * perPage
  const where: any = {
    wedding: scope,
    ...(filter !== 'ALL' ? { attendance: filter } : {}),
    ...(search ? { guest: { guestName: { contains: search, mode: 'insensitive' } } } : {}),
  }

  const [rsvps, total, allRsvps] = await Promise.all([
    prisma.rSVP.findMany({
      where,
      skip,
      take: perPage,
      orderBy: { createdAt: 'desc' },
      include: {
        guest: { select: { guestName: true } },
        wedding: { select: { slug: true, timezone: true, brideName: true, groomName: true } },
      },
    }),
    prisma.rSVP.count({ where }),
    prisma.rSVP.findMany({
      where: { wedding: scope },
      select: { attendance: true, totalGuest: true },
    }),
  ])

  const stats: RsvpStats = {
    total: allRsvps.length,
    attending: allRsvps.filter((r: any) => r.attendance === 'ATTENDING').length,
    notAttending: allRsvps.filter((r: any) => r.attendance === 'NOT_ATTENDING').length,
    maybe: allRsvps.filter((r: any) => r.attendance === 'MAYBE').length,
    totalExpectedGuests: allRsvps
      .filter((r: any) => r.attendance === 'ATTENDING')
      .reduce((sum: number, r: any) => sum + (r.totalGuest ?? 1), 0),
  }

  return {
    items: rsvps.map((r: any) => ({
      id: r.id,
      guestName: r.guest?.guestName ?? 'Tamu',
      attendance: r.attendance,
      totalGuest: r.totalGuest,
      message: r.message ?? '',
      weddingTitle: joinNames(r.wedding?.groomName, r.wedding?.brideName),
      weddingSlug: r.wedding?.slug ?? '',
      timezone: r.wedding?.timezone ?? 'Asia/Jakarta',
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
    })),
    total,
    totalPages: Math.ceil(total / perPage),
    stats,
  }
}

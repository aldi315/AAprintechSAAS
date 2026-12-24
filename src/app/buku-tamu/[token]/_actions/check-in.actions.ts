'use server'
/**
 * SERVER ACTION — Mencatat kedatangan tamu dari halaman resepsionis.
 * Tanpa login: yang memegang tautan rahasia boleh mencatat tamu di undangan itu saja.
 */
import { randomBytes } from 'crypto'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { findCheckInGuest, getCheckInTotals, getCheckInWedding, listCheckInGuests } from '@/application/queries/check-in.queries'
import { MAX_PEOPLE, type CheckInGuest, type CheckInTotals } from '@/lib/check-in'

export type CheckInResult =
  | { status: 'arrived' | 'already' | 'cancelled'; guest: CheckInGuest; totals: CheckInTotals }
  | { status: 'unknown' | 'closed' | 'invalid' }

const text = z.string().trim().min(1).max(100)
const people = z.number().int().min(1).max(MAX_PEOPLE)
const who = z.union([z.object({ guestCode: text }).strict(), z.object({ id: text }).strict()])

/** Dari QR (guestCode) atau dari hasil cari nama (id). */
export async function checkInAction(token: string, by: { guestCode: string } | { id: string }): Promise<CheckInResult> {
  const input = who.safeParse(by)
  if (!input.success) return { status: 'unknown' }
  const wedding = await getCheckInWedding(String(token))
  if (!wedding) return { status: 'closed' }
  const guest = await findCheckInGuest(wedding.id, input.data)
  if (!guest) return { status: 'unknown' }

  // Dua resepsionis bisa memindai QR yang sama bersamaan: hanya satu yang tercatat
  const { count } = await prisma.checkIn.createMany({
    data: [{ guestId: guest.id, people: Math.min(Math.max(guest.people, 1), MAX_PEOPLE) }],
    skipDuplicates: true,
  })
  const [saved, totals] = await Promise.all([findCheckInGuest(wedding.id, { id: guest.id }), getCheckInTotals(wedding.id)])
  return saved ? { status: count ? 'arrived' : 'already', guest: saved, totals } : { status: 'unknown' }
}

/** Ubah jumlah orang, atau batalkan kedatangan (null). */
export async function updateCheckInAction(token: string, guestId: string, count: number | null): Promise<CheckInResult> {
  const input = z.object({ id: text, count: people.nullable() }).safeParse({ id: guestId, count })
  if (!input.success) return { status: 'invalid' }
  const wedding = await getCheckInWedding(String(token))
  if (!wedding) return { status: 'closed' }

  const where = { guestId: input.data.id, guest: { weddingId: wedding.id } }
  if (input.data.count === null) await prisma.checkIn.deleteMany({ where })
  else await prisma.checkIn.updateMany({ where, data: { people: input.data.count } })

  const [guest, totals] = await Promise.all([findCheckInGuest(wedding.id, { id: input.data.id }), getCheckInTotals(wedding.id)])
  return guest ? { status: guest.arrivedAt ? 'arrived' : 'cancelled', guest, totals } : { status: 'unknown' }
}

/** Tamu yang tidak ada di daftar undangan, dicatat langsung sebagai sudah datang. */
export async function addWalkInAction(token: string, name: string): Promise<CheckInResult> {
  const input = text.safeParse(name)
  if (!input.success) return { status: 'invalid' }
  const wedding = await getCheckInWedding(String(token))
  if (!wedding) return { status: 'closed' }

  const { id } = await prisma.invitationGuest.create({
    data: {
      weddingId: wedding.id,
      guestName: input.data,
      guestCode: randomBytes(5).toString('hex').toUpperCase(),
      checkIn: { create: {} },
    },
    select: { id: true },
  })
  const [guest, totals] = await Promise.all([findCheckInGuest(wedding.id, { id }), getCheckInTotals(wedding.id)])
  return guest ? { status: 'arrived', guest, totals } : { status: 'unknown' }
}

export async function searchCheckInAction(token: string, query: string): Promise<CheckInGuest[] | null> {
  const input = text.safeParse(query)
  if (!input.success) return []
  const wedding = await getCheckInWedding(String(token))
  return wedding && (await listCheckInGuests(wedding.id, { search: input.data, perPage: 20 })).items
}

'use server'
/**
 * Server Actions — Daftar tamu & pengiriman undangan
 */
import { requireReseller, weddingScope } from '@/lib/reseller-guard'
import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { randomBytes } from 'crypto'
import { LINK_TAG, MAX_GUESTS_PER_BATCH, MAX_MESSAGE, parseGuestLines } from '@/lib/guest-message'
import { logWeddingActivity } from '@/lib/activity'

interface ActionResult { success: boolean; error?: string }

const generateGuestCode = () => randomBytes(5).toString('hex').toUpperCase()

/** Tambah satu atau banyak tamu sekaligus, satu tamu per baris. */
export async function createGuestsAction(weddingId: string, text: string): Promise<ActionResult & { added?: number; skipped?: number }> {
  const ctx = await requireReseller()
  const { names, errors } = parseGuestLines(String(text ?? ''))
  if (errors.length) return { success: false, error: `Perbaiki dulu: ${errors.slice(0, 3).join('; ')}.` }
  if (!names.length) return { success: false, error: 'Isi minimal satu nama tamu.' }
  if (names.length > MAX_GUESTS_PER_BATCH) return { success: false, error: `Maksimal ${MAX_GUESTS_PER_BATCH} tamu sekali tambah.` }

  const wedding = weddingId
    ? await prisma.wedding.findFirst({ where: { id: weddingId, ...weddingScope(ctx) }, select: { id: true } })
    : null
  if (!wedding) return { success: false, error: 'Pilih undangan untuk tamu ini.' }

  // Daftar yang ditempel ulang tidak membuat tamu ganda
  const existing = await prisma.invitationGuest.findMany({ where: { weddingId: wedding.id }, select: { guestName: true } })
  const seen = new Set(existing.map((g) => g.guestName.toLowerCase()))
  const fresh = names.filter((name) => {
    const key = name.toLowerCase()
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })

  // Daftar diurutkan dari yang terbaru, jadi baris pertama diberi waktu paling akhir agar urutannya sama dengan yang diketik
  const now = Date.now()
  await prisma.invitationGuest.createMany({
    data: fresh.map((name, i) => ({
      weddingId: wedding.id,
      guestName: name,
      guestCode: generateGuestCode(),
      createdAt: new Date(now - i),
    })),
  })

  if (fresh.length) await logWeddingActivity('guest.added', wedding.id, `${fresh.length} tamu`)
  revalidatePath('/dashboard/guests')
  return { success: true, added: fresh.length, skipped: names.length - fresh.length }
}

export async function saveGuestMessageAction(weddingId: string, message: string): Promise<ActionResult> {
  const ctx = await requireReseller()
  const text = String(message ?? '').trim()
  if (!text.includes(LINK_TAG)) return { success: false, error: `Teks pengantar harus memuat ${LINK_TAG} agar tamu mendapat tautannya.` }
  if (text.length > MAX_MESSAGE) return { success: false, error: `Teks pengantar maksimal ${MAX_MESSAGE} huruf.` }

  const wedding = weddingId
    ? await prisma.wedding.findFirst({ where: { id: weddingId, ...weddingScope(ctx) }, select: { id: true } })
    : null
  if (!wedding) return { success: false, error: 'Undangan tidak ditemukan.' }
  await prisma.wedding.update({ where: { id: wedding.id }, data: { guestMessage: text } })
  await logWeddingActivity('guest.message', wedding.id)
  revalidatePath('/dashboard/guests')
  return { success: true }
}

/** Penanda dari klik tombol kirim. Daftar sengaja tidak dimuat ulang supaya posisinya tidak bergeser saat mengeklik berurutan. */
export async function markGuestSentAction(guestId: string, sent: boolean): Promise<ActionResult> {
  const ctx = await requireReseller()
  if (!guestId) return { success: false, error: 'Tamu tidak ditemukan.' }
  const { count } = await prisma.invitationGuest.updateMany({
    where: { id: guestId, wedding: weddingScope(ctx) },
    data: { sentAt: sent ? new Date() : null },
  })
  if (count && sent) {
    const guest = await prisma.invitationGuest.findUnique({ where: { id: guestId }, select: { weddingId: true } })
    if (guest) await logWeddingActivity('guest.sent', guest.weddingId)
  }
  return count ? { success: true } : { success: false, error: 'Tamu tidak ditemukan.' }
}

export async function deleteGuestAction(guestId: string): Promise<ActionResult> {
  const ctx = await requireReseller()

  const guest = await prisma.invitationGuest.findFirst({
    where: { id: guestId, wedding: weddingScope(ctx) },
    select: { id: true, guestName: true, weddingId: true },
  })
  if (!guest) return { success: false, error: 'Tamu tidak ditemukan.' }

  // Delete related RSVPs first
  await prisma.rSVP.deleteMany({ where: { guestId: guest.id } })
  await prisma.invitationGuest.delete({ where: { id: guest.id } })
  await logWeddingActivity('guest.deleted', guest.weddingId, guest.guestName)

  revalidatePath('/dashboard/guests')
  return { success: true }
}

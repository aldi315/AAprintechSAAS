'use server'
/**
 * Server Actions — Acara undangan (tanggal, jam, tempat).
 * Dipakai pelanggan & reseller di halaman edit undangan.
 * Simpan = ganti seluruh daftar acara undangan itu (maks. 6).
 */
import { z } from 'zod'
import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { requireReseller, weddingScope } from '@/lib/reseller-guard'
import { TIMEZONES, fromLocalParts } from '@/lib/event-time'
import { logWeddingActivity } from '@/lib/activity'
import { EVENT_TOO_FAR, EXPIRED, eventTooFar, isExpired } from '@/lib/active-period'
import { EVENTS_LOCKED, namesLocked, restricted, reusesEvents } from '@/lib/invitation-lock'

const EventInput = z.object({
  name: z.string().trim().min(2, 'Nama acara wajib diisi').max(80),
  date: z.string().min(1, 'Tanggal acara wajib diisi'),
  startTime: z.string().min(1, 'Jam mulai wajib diisi'),
  endTime: z.string().default(''),
  location: z.string().trim().max(500).default(''),
  mapsUrl: z.string().trim().max(1000).default(''),
  dresscode: z.string().trim().max(120).default(''),
  note: z.string().trim().max(500).default(''),
})

const SaveEventsInput = z.object({
  weddingId: z.string().min(1),
  timezone: z.enum(TIMEZONES.map((t) => t.value) as [string, ...string[]]),
  events: z.array(EventInput).max(6, 'Maksimal 6 acara.'),
})

export type EventFormInput = z.input<typeof EventInput>

interface ActionResult {
  success: boolean
  error?: string
}

export async function saveEventsAction(input: z.input<typeof SaveEventsInput>): Promise<ActionResult> {
  const parsed = SaveEventsInput.safeParse(input)
  if (!parsed.success) {
    const issue = parsed.error.issues[0]
    const at = typeof issue?.path[1] === 'number' ? `Acara ${Number(issue.path[1]) + 1}: ` : ''
    return { success: false, error: `${at}${issue?.message ?? 'Input tidak valid.'}` }
  }
  const { weddingId, timezone, events } = parsed.data

  const ctx = await requireReseller()
  const wedding = await prisma.wedding.findFirst({
    where: { id: weddingId, ...weddingScope(ctx) },
    select: { id: true, status: true, paidAt: true, publishedAt: true, price: true, extendedUntil: true, events: { select: { startTime: true, endTime: true } } },
  })
  if (!wedding) return { success: false, error: 'Undangan tidak ditemukan.' }

  if (events.some((e) => e.mapsUrl && !/^https?:\/\//i.test(e.mapsUrl))) {
    return { success: false, error: 'Link Google Maps harus diawali https://' }
  }

  const rows = []
  for (const [i, e] of events.entries()) {
    const start = fromLocalParts(e.date, e.startTime, timezone)
    if (!start) return { success: false, error: `Acara ${i + 1}: tanggal atau jam mulai tidak valid.` }
    const end = e.endTime ? fromLocalParts(e.date, e.endTime, timezone) : null
    if (e.endTime && !end) return { success: false, error: `Acara ${i + 1}: jam selesai tidak valid.` }
    if (end && end <= start) return { success: false, error: `Acara ${i + 1}: jam selesai harus setelah jam mulai.` }
    rows.push({
      weddingId,
      name: e.name,
      startTime: start,
      endTime: end,
      location: e.location || null,
      mapsUrl: e.mapsUrl || null,
      dresscode: e.dresscode || null,
      note: e.note || null,
    })
  }

  if (restricted(ctx.role)) {
    // Acara baru ikut menentukan masa aktif, jadi tidak boleh membuka lagi undangan yang sudah berakhir
    if (isExpired(wedding)) return { success: false, error: EXPIRED }
    if (namesLocked(wedding) && reusesEvents(rows, wedding.events)) return { success: false, error: EVENTS_LOCKED }
    if (eventTooFar(rows, wedding.publishedAt)) return { success: false, error: EVENT_TOO_FAR }
  }

  await prisma.$transaction([
    prisma.weddingEvent.deleteMany({ where: { weddingId } }),
    ...(rows.length ? [prisma.weddingEvent.createMany({ data: rows })] : []),
    // Sentuh undangan agar preview & daftar ikut diperbarui; simpan zona waktu
    prisma.wedding.update({ where: { id: weddingId }, data: { timezone } }),
  ])

  await logWeddingActivity('wedding.events', weddingId)
  revalidatePath(`/dashboard/weddings/${weddingId}`)
  revalidatePath('/dashboard/weddings')
  return { success: true }
}

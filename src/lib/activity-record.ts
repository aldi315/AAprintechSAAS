/**
 * SERVER LIB — Tulis satu baris log aktivitas untuk pelaku yang sudah diketahui.
 * Di dalam Server Action yang memakai sesi, pakai logActivity dari '@/lib/activity'.
 */
import { prisma } from '@/lib/prisma'
import type { ActivityAction } from '@/lib/activity.shared'

export interface Actor {
  id?: string | null
  name?: string | null
  email?: string | null
  role?: string | null
  resellerId?: string | null
}

/** Dilakukan berkali-kali dalam satu sesi kerja: cukup satu baris, waktunya yang diperbarui */
const REPEATED: ActivityAction[] = ['wedding.design', 'wedding.events', 'guest.sent', 'media.uploaded', 'media.deleted', 'payment.started']
const REPEAT_WINDOW_MS = 15 * 60 * 1000

/** Gagal mencatat tidak boleh menggagalkan pekerjaan pengguna */
export async function recordActivity(actor: Actor, action: ActivityAction, detail = ''): Promise<void> {
  try {
    const text = detail.slice(0, 300)
    if (actor.id && REPEATED.includes(action)) {
      const { count } = await prisma.activityLog.updateMany({
        where: { userId: actor.id, action, detail: text, createdAt: { gte: new Date(Date.now() - REPEAT_WINDOW_MS) } },
        data: { createdAt: new Date() },
      })
      if (count) return
    }
    await prisma.activityLog.create({
      data: {
        userId: actor.id ?? null,
        actorName: actor.name?.trim() || actor.email || 'Tanpa nama',
        actorEmail: actor.email ?? null,
        actorRole: actor.role ?? null,
        resellerId: actor.resellerId ?? null,
        action,
        detail: text,
      },
    })
  } catch (err) {
    console.error('[aktivitas] gagal mencatat:', err instanceof Error ? err.message : err)
  }
}

/** SERVER LIB — Catat aktivitas pengguna yang sedang login. Tidak pernah melempar error. */
import { getServerSession } from 'next-auth'
import { authOptions } from '@/infrastructure/auth/authOptions'
import { recordActivity } from '@/lib/activity-record'
import type { ActivityAction } from '@/lib/activity.shared'
import { joinNames } from '@/lib/event-kinds'
import { prisma } from '@/lib/prisma'

export async function logActivity(action: ActivityAction, detail = ''): Promise<void> {
  try {
    const user = (await getServerSession(authOptions))?.user
    if (user) await recordActivity(user, action, detail)
  } catch (err) {
    console.error('[aktivitas] sesi tidak terbaca:', err instanceof Error ? err.message : err)
  }
}

/** Nama undangan untuk keterangan log. Untuk penghapusan, baca SEBELUM datanya dihapus. */
export async function weddingNames(weddingId: string | string[]): Promise<string> {
  const ids = [weddingId].flat()
  try {
    const rows = await prisma.wedding.findMany({ where: { id: { in: ids } }, select: { groomName: true, brideName: true }, take: 5 })
    const more = ids.length > 1 && ids.length > rows.length ? ` dan ${ids.length - rows.length} lainnya` : ''
    return rows.map((w) => joinNames(w.groomName, w.brideName)).join(', ') + more
  } catch (err) {
    console.error('[aktivitas] undangan tidak terbaca:', err instanceof Error ? err.message : err)
    return ''
  }
}

/** Keterangannya diisi nama undangan, ditambah `extra` bila ada */
export async function logWeddingActivity(action: ActivityAction, weddingId: string, extra = ''): Promise<void> {
  await logActivity(action, [await weddingNames(weddingId), extra].filter(Boolean).join(' · '))
}

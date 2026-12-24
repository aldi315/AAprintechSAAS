/** APPLICATION LAYER — Log aktivitas (hanya untuk Super Admin). */
import { prisma } from '@/lib/prisma'
import { ACTIVITIES, ACTIVITY_ROLES } from '@/lib/activity.shared'

export type ActivityRole = (typeof ACTIVITY_ROLES)[number]['key']

export async function getActivityLogs({ role, search, userId, page, perPage = 30 }: {
  role: ActivityRole; search: string; userId: string; page: number; perPage?: number
}) {
  const match = ACTIVITY_ROLES.find((r) => r.key === role)
  const text = { contains: search, mode: 'insensitive' as const }
  // Yang tersimpan kuncinya, sedangkan admin mencari teks yang terlihat
  const actions = Object.entries(ACTIVITIES).filter(([, label]) => label.toLowerCase().includes(search.toLowerCase())).map(([key]) => key)
  const where = {
    AND: [
      match && 'role' in match ? { actorRole: match.role } : {},
      userId ? { userId } : {},
      search ? { OR: [
        { actorName: text }, { actorEmail: text }, { detail: text }, { action: { in: actions } },
        { reseller: { businessName: text } },
      ] } : {},
    ],
  }
  const [items, total, user] = await Promise.all([
    prisma.activityLog.findMany({
      where, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], skip: (page - 1) * perPage, take: perPage,
      include: { reseller: { select: { businessName: true } } },
    }),
    prisma.activityLog.count({ where }),
    userId ? prisma.user.findFirst({ where: { id: userId, deletedAt: undefined }, select: { name: true } }) : null,
  ])
  return { items, total, totalPages: Math.ceil(total / perPage), userName: userId ? user?.name ?? 'pengguna ini' : null }
}

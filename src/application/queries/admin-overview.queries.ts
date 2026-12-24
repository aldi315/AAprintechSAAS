/**
 * APPLICATION QUERIES — Ringkasan dashboard Super Admin
 * Semua pengelompokan per hari memakai zona waktu WIB (Asia/Jakarta).
 */
import { prisma } from '@/lib/prisma'

const TZ = 'Asia/Jakarta'
const DAY_MS = 86_400_000

/** "YYYY-MM-DD" menurut kalender WIB */
export const wibKey = (d: Date) => d.toLocaleDateString('en-CA', { timeZone: TZ })
/** Awal hari WIB untuk sebuah key */
const wibStart = (key: string) => new Date(`${key}T00:00:00+07:00`)

export type ActivityDay = { date: string; weddings: number; rsvps: number; signups: number }
export type ScheduleEvent = {
  id: string
  weddingId: string
  couple: string
  name: string
  start: string
  end: string | null
  day: string
}
export type RecentUser = { id: string; name: string; email: string; role: string; createdAt: string }

export interface AdminOverview {
  activity: ActivityDay[]
  weddingStatus: { published: number; draft: number; archived: number }
  payment: { paid: number; unpaid: number; free: number }
  week: { days: string[]; today: string; events: ScheduleEvent[] }
  recentUsers: RecentUser[]
}

export async function getAdminOverview(days = 30): Promise<AdminOverview> {
  const today = wibKey(new Date())
  const since = new Date(wibStart(today).getTime() - (days - 1) * DAY_MS)

  // Minggu berjalan, Senin–Minggu (WIB)
  const todayNoon = new Date(`${today}T12:00:00Z`)
  const mondayOffset = (todayNoon.getUTCDay() + 6) % 7
  const weekDays = Array.from({ length: 7 }, (_, i) =>
    new Date(todayNoon.getTime() + (i - mondayOffset) * DAY_MS).toISOString().slice(0, 10),
  )
  const weekFrom = wibStart(weekDays[0])
  const weekTo = new Date(wibStart(weekDays[6]).getTime() + DAY_MS)

  const db = prisma
  const [weddings, rsvps, signups, statusGroups, paid, unpaid, free, events, recentUsers] = await Promise.all([
    db.wedding.findMany({ where: { deletedAt: null, createdAt: { gte: since } }, select: { createdAt: true } }),
    db.rSVP.findMany({ where: { createdAt: { gte: since }, wedding: { deletedAt: null } }, select: { createdAt: true } }),
    db.user.findMany({
      where: { deletedAt: null, role: { not: 'SUPER_ADMIN' }, createdAt: { gte: since } },
      select: { createdAt: true },
    }),
    db.wedding.groupBy({ by: ['status'], where: { deletedAt: null }, _count: { _all: true } }),
    db.wedding.count({ where: { deletedAt: null, price: { gt: 0 }, paidAt: { not: null } } }),
    db.wedding.count({ where: { deletedAt: null, OR: [{ price: { gt: 0 }, paidAt: null }, { features: { some: { paidAt: null } } }] } }),
    db.wedding.count({ where: { deletedAt: null, price: { lte: 0 }, features: { none: { paidAt: null } } } }),
    db.weddingEvent.findMany({
      where: { startTime: { gte: weekFrom, lt: weekTo }, wedding: { deletedAt: null } },
      orderBy: { startTime: 'asc' },
      take: 60,
      select: {
        id: true,
        name: true,
        startTime: true,
        endTime: true,
        wedding: { select: { id: true, groomName: true, brideName: true } },
      },
    }),
    db.user.findMany({
      where: { deletedAt: null, role: { not: 'SUPER_ADMIN' } },
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    }),
  ])

  // Kerangka harian (hari tanpa data tetap 0)
  const activity: ActivityDay[] = Array.from({ length: days }, (_, i) => ({
    date: wibKey(new Date(since.getTime() + i * DAY_MS + DAY_MS / 2)),
    weddings: 0,
    rsvps: 0,
    signups: 0,
  }))
  const byDate = new Map(activity.map((d) => [d.date, d]))
  const tally = (rows: { createdAt: Date }[], field: 'weddings' | 'rsvps' | 'signups') => {
    for (const r of rows) {
      const bucket = byDate.get(wibKey(new Date(r.createdAt)))
      if (bucket) bucket[field]++
    }
  }
  tally(weddings, 'weddings')
  tally(rsvps, 'rsvps')
  tally(signups, 'signups')

  const statusCount = (s: string) =>
    statusGroups.find((g: { status: string }) => g.status === s)?._count._all ?? 0

  return {
    activity,
    weddingStatus: { published: statusCount('PUBLISHED'), draft: statusCount('DRAFT'), archived: statusCount('ARCHIVED') },
    payment: { paid, unpaid, free },
    week: {
      days: weekDays,
      today,
      events: events.map((e: any) => ({
        id: e.id,
        weddingId: e.wedding.id,
        couple: `${e.wedding.groomName} & ${e.wedding.brideName}`,
        name: e.name,
        start: new Date(e.startTime).toISOString(),
        end: e.endTime ? new Date(e.endTime).toISOString() : null,
        day: wibKey(new Date(e.startTime)),
      })),
    },
    recentUsers: recentUsers.map((u: any) => ({ ...u, createdAt: new Date(u.createdAt).toISOString() })),
  }
}

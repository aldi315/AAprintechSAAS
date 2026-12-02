'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { CalendarHeart, ChevronRight } from 'lucide-react'
import type { ScheduleEvent } from '@/application/queries/admin-overview.queries'
import { cn } from '@/lib/utils'

const TZ = 'Asia/Jakarta'
const dayDate = (key: string) => new Date(`${key}T12:00:00Z`)
const time = (iso: string) =>
  new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: TZ }).format(new Date(iso)).replace('.', ':')

/** Kalender minggu berjalan + daftar acara pada hari yang dipilih. */
export function WeekSchedule({ days, today, events }: { days: string[]; today: string; events: ScheduleEvent[] }) {
  const [selected, setSelected] = useState(today)
  const [now, setNow] = useState<number | null>(null)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- butuh jam browser untuk status "berlangsung"
    setNow(Date.now())
    const id = setInterval(() => setNow(Date.now()), 60_000)
    return () => clearInterval(id)
  }, [])

  const month = dayDate(today).toLocaleDateString('id-ID', { month: 'long', year: 'numeric', timeZone: 'UTC' })
  const list = events.filter((e) => e.day === selected)
  const heading =
    selected === today
      ? 'Hari ini'
      : dayDate(selected).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })

  const statusOf = (e: ScheduleEvent) => {
    if (now === null) return null
    const start = new Date(e.start).getTime()
    // Tanpa jam selesai: anggap acara berlangsung 3 jam
    const end = e.end ? new Date(e.end).getTime() : start + 3 * 3_600_000
    if (now >= start && now <= end) return 'live'
    if (now > end) return 'done'
    return 'upcoming'
  }

  return (
    <section style={{ ['--delay' as string]: '160ms' }} className="dash-rise rounded-2xl bg-card ring-1 ring-black/[0.04] shadow-[0_1px_2px_rgba(16,24,40,0.04)] dark:ring-white/[0.06]">
      <div className="flex items-start justify-between gap-4 px-5 pb-3 pt-5">
        <div>
          <h2 className="font-semibold text-foreground">Jadwal acara</h2>
          <p className="mt-0.5 text-xs capitalize text-muted-foreground">{month}</p>
        </div>
        <Link href="/admin/invitations" className="text-xs font-semibold text-(--bo-link) hover:underline">
          Kelola
        </Link>
      </div>

      <div className="grid grid-cols-7 gap-1 px-4" role="tablist" aria-label="Pilih hari">
        {days.map((d) => {
          const date = dayDate(d)
          const isSel = d === selected
          const has = events.some((e) => e.day === d)
          return (
            <button
              key={d}
              type="button"
              role="tab"
              aria-selected={isSel}
              onClick={() => setSelected(d)}
              className={cn(
                'flex flex-col items-center gap-1 rounded-xl py-2 transition-colors',
                isSel ? 'bg-accent text-accent-foreground' : 'hover:bg-muted',
              )}
            >
              <span className={cn('text-[10px] font-medium uppercase', isSel ? 'text-accent-foreground' : 'text-muted-foreground')}>
                {date.toLocaleDateString('id-ID', { weekday: 'short', timeZone: 'UTC' }).replace('.', '')}
              </span>
              <span className={cn('text-sm font-semibold tabular-nums', d === today && !isSel && 'text-(--bo-link)')}>
                {date.getUTCDate()}
              </span>
              <span className={cn('size-1 rounded-full', has ? 'bg-primary' : 'bg-transparent')} />
            </button>
          )
        })}
      </div>

      <div className="px-5 pb-5 pt-4">
        <p className="mb-2.5 text-xs font-medium capitalize text-muted-foreground">{heading}</p>
        {list.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-xs text-muted-foreground">
            Tidak ada acara pernikahan di hari ini.
          </div>
        ) : (
          <ul key={selected} className="space-y-2">
            {list.map((e, i) => {
              const st = statusOf(e)
              return (
                <li key={e.id} className="dash-rise" style={{ ['--delay' as string]: `${i * 50}ms` }}>
                  <Link
                    href={`/admin/invitations/${e.weddingId}/guests`}
                    className="group flex items-center gap-3 rounded-xl bg-accent/50 p-3 ring-1 ring-transparent transition-colors hover:bg-accent hover:ring-border"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-card text-accent-foreground ring-1 ring-border">
                      <CalendarHeart className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-foreground">{e.couple}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {time(e.start)}{e.end ? `–${time(e.end)}` : ''} · {e.name}
                        {st === 'live' && <span className="font-semibold text-emerald-700 dark:text-emerald-400"> · sedang berlangsung</span>}
                        {st === 'done' && <span> · selesai</span>}
                      </p>
                    </div>
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground transition-transform group-hover:translate-x-0.5">
                      <ChevronRight className="size-4" />
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </section>
  )
}

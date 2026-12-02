'use client'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { ActivityDay } from '@/application/queries/admin-overview.queries'
import { cn } from '@/lib/utils'

type Metric = 'weddings' | 'rsvps' | 'signups'
const METRICS: { key: Metric; label: string; unit: string }[] = [
  { key: 'weddings', label: 'Undangan baru', unit: 'undangan' },
  { key: 'rsvps', label: 'RSVP', unit: 'RSVP' },
  { key: 'signups', label: 'Pendaftar', unit: 'pendaftar' },
]
const RANGES = [7, 14, 30] as const

const PAD = { top: 16, right: 16, bottom: 28, left: 40 }
const HEIGHT = 260

const fmt = (date: string, opts: Intl.DateTimeFormatOptions) =>
  new Date(`${date}T12:00:00`).toLocaleDateString('id-ID', opts)

/** Batas atas sumbu Y yang "bulat" dan habis dibagi 4 */
function niceMax(n: number) {
  if (n <= 4) return 4
  const pow = 10 ** Math.floor(Math.log10(n))
  const step = [1, 2, 2.5, 5, 10].find((s) => s * pow >= n) ?? 10
  const max = step * pow
  return max % 4 === 0 ? max : Math.ceil(max / 4) * 4
}

/** Kurva halus (Catmull-Rom → Bezier), dijepit agar tidak turun di bawah garis nol */
function smoothPath(pts: [number, number][], floorY: number) {
  if (pts.length < 2) return ''
  let d = `M${pts[0][0]},${pts[0][1]}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[i + 2] ?? p2
    const c1y = Math.min(floorY, p1[1] + (p2[1] - p0[1]) / 6)
    const c2y = Math.min(floorY, p2[1] - (p3[1] - p1[1]) / 6)
    d += ` C${p1[0] + (p2[0] - p0[0]) / 6},${c1y} ${p2[0] - (p3[0] - p1[0]) / 6},${c2y} ${p2[0]},${p2[1]}`
  }
  return d
}

function Segmented<T extends string | number>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string }[]
  value: T
  onChange: (v: T) => void
  label: string
}) {
  return (
    <div role="tablist" aria-label={label} className="inline-flex rounded-xl bg-background p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="tab"
          aria-selected={o.value === value}
          onClick={() => onChange(o.value)}
          className={cn(
            'h-7 rounded-lg px-3 text-xs font-semibold transition-all',
            o.value === value
              ? 'bg-card text-(--bo-link) shadow-sm'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function ActivityChart({ data }: { data: ActivityDay[] }) {
  const [metric, setMetric] = useState<Metric>('weddings')
  const [range, setRange] = useState<number>(14)
  const [active, setActive] = useState<number | null>(null)
  const [width, setWidth] = useState(0)
  const boxRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = boxRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const rows = useMemo(() => data.slice(-range), [data, range])
  const values = rows.map((r) => r[metric])
  const total = values.reduce((a, b) => a + b, 0)
  const max = niceMax(Math.max(0, ...values))
  const meta = METRICS.find((m) => m.key === metric)!

  const innerW = Math.max(0, width - PAD.left - PAD.right)
  const innerH = HEIGHT - PAD.top - PAD.bottom
  const x = (i: number) => PAD.left + (rows.length <= 1 ? innerW / 2 : (i / (rows.length - 1)) * innerW)
  const y = (v: number) => PAD.top + innerH - (v / max) * innerH
  const baseY = PAD.top + innerH
  const pts = values.map((v, i) => [x(i), y(v)] as [number, number])
  const line = smoothPath(pts, baseY)
  const area = line ? `${line} L${x(rows.length - 1)},${baseY} L${x(0)},${baseY} Z` : ''
  const labelEvery = range === 30 ? 5 : range === 14 ? 2 : 1
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max)

  const onMove = (e: React.PointerEvent<SVGRectElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const rel = (e.clientX - rect.left) / rect.width
    setActive(Math.max(0, Math.min(rows.length - 1, Math.round(rel * (rows.length - 1)))))
  }

  const tip = active !== null ? { x: x(active), y: y(values[active]), row: rows[active], v: values[active] } : null

  return (
    <section style={{ ['--delay' as string]: '120ms' }} className="dash-rise min-w-0 rounded-2xl bg-card ring-1 ring-black/[0.04] shadow-[0_1px_2px_rgba(16,24,40,0.04)] dark:ring-white/[0.06]">
      <div className="flex flex-col gap-3 px-5 pb-4 pt-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="font-semibold text-foreground">Aktivitas platform</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            <span className="font-semibold tabular-nums text-foreground">{total}</span> {meta.unit} dalam {range} hari terakhir
          </p>
        </div>
        <Segmented
          label="Rentang waktu"
          value={range}
          onChange={(r) => { setRange(r); setActive(null) }}
          options={RANGES.map((r) => ({ value: r, label: `${r} hari` }))}
        />
      </div>

      <div className="px-5">
        <Segmented
          label="Pilih data"
          value={metric}
          onChange={(v) => { setMetric(v); setActive(null) }}
          options={METRICS.map((m) => ({ value: m.key, label: m.label }))}
        />
      </div>

      <div ref={boxRef} className="relative mt-2 px-1 pb-3" style={{ height: HEIGHT + 12 }}>
        {width > 0 && (
          <svg width={width} height={HEIGHT} className="overflow-visible" role="img" aria-label={`${meta.label}: ${total} dalam ${range} hari terakhir`}>
            <defs>
              <linearGradient id="bo-area" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="var(--bo-series-1)" stopOpacity="0.28" />
                <stop offset="100%" stopColor="var(--bo-series-1)" stopOpacity="0" />
              </linearGradient>
            </defs>

            {ticks.map((t, i) => (
              <g key={i}>
                <line
                  x1={PAD.left}
                  x2={width - PAD.right}
                  y1={y(t)}
                  y2={y(t)}
                  className={i === 0 ? 'stroke-border' : 'stroke-border/70'}
                  strokeDasharray={i === 0 ? undefined : '3 4'}
                />
                <text x={PAD.left - 10} y={y(t)} dy="0.32em" textAnchor="end" className="fill-muted-foreground text-[11px] tabular-nums">
                  {Number.isInteger(t) ? t : t.toFixed(1)}
                </text>
              </g>
            ))}

            {rows.map((r, i) => {
              const fromEnd = rows.length - 1 - i
              if (fromEnd % labelEvery !== 0) return null
              return (
                <text key={r.date} x={x(i)} y={HEIGHT - 6} textAnchor="middle" className={cn('text-[11px] tabular-nums', fromEnd === 0 ? 'fill-foreground font-semibold' : 'fill-muted-foreground')}>
                  {fmt(r.date, { day: 'numeric' })}
                </text>
              )
            })}

            {/* key: gambar ulang animasi saat data/rentang berganti */}
            <g key={`${metric}-${range}`}>
              <path d={area} fill="url(#bo-area)" className="dash-fade" />
              <path
                d={line}
                fill="none"
                stroke="var(--bo-series-1)"
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={1000}
                className="dash-draw"
                style={{ ['--len' as string]: 1000 }}
              />
              {range <= 14 && pts.map(([px, py], i) => (
                <circle key={i} cx={px} cy={py} r={3} className="fill-card dash-fade" stroke="var(--bo-series-1)" strokeWidth={2} />
              ))}
            </g>

            {tip && (
              <g className="pointer-events-none">
                <line x1={tip.x} x2={tip.x} y1={PAD.top} y2={baseY} stroke="var(--bo-series-1)" strokeDasharray="3 3" strokeOpacity={0.6} />
                <circle cx={tip.x} cy={tip.y} r={6} fill="var(--bo-series-1)" fillOpacity={0.2} />
                <circle cx={tip.x} cy={tip.y} r={4} fill="var(--bo-series-1)" className="stroke-card" strokeWidth={2} />
              </g>
            )}

            <rect
              x={PAD.left}
              y={PAD.top}
              width={innerW}
              height={innerH}
              fill="transparent"
              onPointerMove={onMove}
              onPointerLeave={() => setActive(null)}
            />
          </svg>
        )}

        {tip && (
          <div
            role="tooltip"
            className="pointer-events-none absolute z-10 whitespace-nowrap rounded-lg bg-foreground px-2.5 py-1.5 text-xs font-medium text-background shadow-lg"
            style={{
              left: Math.min(Math.max(tip.x, 70), width - 70),
              top: Math.max(tip.y - 44, 0),
              transform: 'translateX(-50%)',
            }}
          >
            {fmt(tip.row.date, { day: 'numeric', month: 'short' })}: <span className="tabular-nums">{tip.v}</span> {meta.unit}
          </div>
        )}
      </div>

    </section>
  )
}


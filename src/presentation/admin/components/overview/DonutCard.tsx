import { Panel } from '@/presentation/backoffice/ui'

type Slice = { label: string; value: number; color: string }

const R = 52
const C = 2 * Math.PI * R
const GAP = 3 // jarak antar segmen (px keliling)

/** Donut dengan angka di tengah dan legenda berupa chip (seperti referensi). */
export function DonutCard({
  title,
  description,
  slices,
  centerValue,
  centerLabel,
  href,
  delay = 0,
}: {
  title: string
  description?: string
  slices: Slice[]
  centerValue: string | number
  centerLabel: string
  href?: string
  delay?: number
}) {
  const total = slices.reduce((s, x) => s + x.value, 0)
  const visible = slices.filter((s) => s.value > 0)
  let offset = 0

  return (
    <Panel title={title} description={description} href={href} linkLabel="Lihat" delay={delay}>
      <div className="flex flex-col items-center px-5 pb-6 pt-2">
        <div className="relative size-44">
          <svg viewBox="0 0 140 140" className="size-full -rotate-90" role="img" aria-label={`${title}: ${slices.map((s) => `${s.label} ${s.value}`).join(', ')}`}>
            <circle cx="70" cy="70" r={R} fill="none" className="stroke-muted" strokeWidth="16" />
            {total > 0 &&
              visible.map((s, i) => {
                const len = (s.value / total) * C
                const dash = visible.length > 1 ? Math.max(len - GAP, 0.5) : len
                const el = (
                  <circle
                    key={s.label}
                    cx="70"
                    cy="70"
                    r={R}
                    fill="none"
                    stroke={s.color}
                    strokeWidth="16"
                    strokeDasharray={`${dash} ${C - dash}`}
                    strokeDashoffset={-offset}
                    className="dash-fade"
                    style={{ ['--delay' as string]: `${delay + 150 + i * 120}ms` }}
                  />
                )
                offset += len
                return el
              })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-semibold tabular-nums tracking-tight text-foreground">{centerValue}</span>
            <span className="text-xs text-muted-foreground">{centerLabel}</span>
          </div>
        </div>

        <ul className="mt-5 flex flex-wrap justify-center gap-2">
          {slices.map((s) => (
            <li key={s.label} className="inline-flex h-7 items-center gap-2 rounded-lg px-2.5 text-xs ring-1 ring-border">
              <span className="size-2 rounded-full" style={{ backgroundColor: s.color }} />
              <span className="text-muted-foreground">{s.label}</span>
              <span className="font-semibold tabular-nums text-foreground">{s.value}</span>
            </li>
          ))}
        </ul>
      </div>
    </Panel>
  )
}

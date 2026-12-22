'use client'
/**
 * Langkah membuat undangan (sama untuk pelanggan & reseller):
 * Data → Template → Desain → Bayar & terbit.
 * Untuk undangan yang sudah dibuat, tiap langkah adalah tautan ke halamannya.
 */
import Link from 'next/link'
import { Check } from 'lucide-react'

export type WizardStep = 1 | 2 | 3 | 4

const STEPS = ['Data undangan', 'Template', 'Desain', 'Bayar & terbit'] as const

export function wizardHrefs(weddingId: string): string[] {
  const base = `/dashboard/weddings/${weddingId}`
  return [base, `${base}/template`, `${base}/editor`, `${base}/bayar`]
}

export function WizardSteps({
  current,
  weddingId,
  onStep,
}: {
  current: WizardStep
  /** Diisi bila undangan sudah dibuat: semua langkah bisa diklik */
  weddingId?: string
  /** Halaman Buat Undangan: hanya langkah sebelumnya yang bisa dipilih */
  onStep?: (step: WizardStep) => void
}) {
  const hrefs = weddingId ? wizardHrefs(weddingId) : null

  return (
    <nav aria-label="Langkah membuat undangan" className="overflow-x-auto">
      <ol className="flex min-w-max items-center gap-2 sm:gap-3">
        {STEPS.map((label, i) => {
          const step = (i + 1) as WizardStep
          const active = step === current
          const done = hrefs ? false : step < current
          const dot = (
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                active
                  ? 'bg-primary text-primary-foreground ring-4 ring-primary/20'
                  : done
                    ? 'bg-primary/20 text-primary'
                    : 'bg-muted text-muted-foreground'
              }`}
            >
              {done ? <Check className="h-3.5 w-3.5" /> : step}
            </span>
          )
          const text = (
            <span className={`text-sm font-medium ${active ? 'text-foreground' : 'text-muted-foreground'}`}>{label}</span>
          )
          const body = <span className="flex items-center gap-2">{dot}{text}</span>

          let item = body
          if (hrefs && !active) {
            item = <Link href={hrefs[i]} className="rounded-full pr-2 hover:bg-muted">{body}</Link>
          } else if (onStep && step < current) {
            item = <button type="button" onClick={() => onStep(step)} className="rounded-full pr-2 hover:bg-muted">{body}</button>
          }

          return (
            <li key={label} className="flex items-center gap-2 sm:gap-3" aria-current={active ? 'step' : undefined}>
              {i > 0 && <span className={`h-0.5 w-6 rounded-full sm:w-10 ${step <= current && !hrefs ? 'bg-primary' : 'bg-border'}`} />}
              {item}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

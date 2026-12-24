'use client'
/**
 * Langkah membuat undangan (sama untuk pelanggan & reseller):
 * Data → Template → Fitur → Desain → Bayar & terbit.
 * Untuk undangan yang sudah dibuat, tiap langkah adalah tautan ke halamannya.
 */
import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { Check } from 'lucide-react'

export type WizardStep = 1 | 2 | 3 | 4 | 5

const STEPS = ['Data undangan', 'Template', 'Fitur', 'Desain', 'Bayar & terbit'] as const

export function wizardHrefs(weddingId: string): string[] {
  const base = `/dashboard/weddings/${weddingId}`
  return [base, `${base}/template`, `${base}/fitur`, `${base}/editor`, `${base}/bayar`]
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

  // HP: daftar langkah lebih lebar dari layar, geser sampai langkah yang aktif terlihat
  const nav = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = nav.current
    const item = el?.querySelector<HTMLElement>('[aria-current="step"]')
    if (el && item) el.scrollLeft += item.getBoundingClientRect().left - el.getBoundingClientRect().left - (el.clientWidth - item.offsetWidth) / 2
  }, [current])

  return (
    <nav ref={nav} aria-label="Langkah membuat undangan" className="overflow-x-auto py-1 [scrollbar-width:none]">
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

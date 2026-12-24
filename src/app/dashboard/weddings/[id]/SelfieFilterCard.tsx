'use client'
import { useState, useTransition } from 'react'
import Link from 'next/link'
import { Camera, CreditCard } from 'lucide-react'
import { updateSelfieFilterAction } from '../_actions/wedding.actions'
import { STORY_FILTERS, type FilterSlug } from '@/lib/story-filters'
import { DesignPicker } from '@/presentation/components/filter/DesignPicker'
import { FrameCanvas } from '@/presentation/components/filter/FrameCanvas'
import type { FrameText } from '@/presentation/components/filter/frames'
import { SampleScene } from '@/presentation/components/filter/SampleScene'
import { Button } from '@/presentation/dashboard/components/ui/Button'
import { Card } from '@/presentation/dashboard/components/ui/Card'
import { Checkbox } from '@/components/ui/checkbox'

const cta = 'inline-flex shrink-0 items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90'

export function SelfieFilterCard({ weddingId, saved, text, state, price }: {
  weddingId: string
  saved: FilterSlug | null
  text: FrameText
  /** Fitur berbayar: belum dipilih, dipilih tapi belum lunas, atau aktif */
  state: 'none' | 'unpaid' | 'active'
  price: string
}) {
  const [active, setActive] = useState(Boolean(saved))
  const [design, setDesign] = useState<FilterSlug>(saved ?? STORY_FILTERS[1].slug)
  const [result, setResult] = useState<{ success: boolean; error?: string } | null>(null)
  const [saving, startSaving] = useTransition()

  const save = () => startSaving(async () => {
    setResult(await updateSelfieFilterAction(weddingId, active ? design : null).catch(() => ({ success: false, error: 'Filter gagal disimpan. Periksa koneksi, lalu coba lagi.' })))
  })

  return (
    <Card>
      <h2 className="text-lg font-semibold text-foreground">Filter Selfie</h2>
      <p className="mt-1 text-sm text-muted-foreground">Tamu menekan tombol Filter Selfie di undangan, berfoto dengan bingkai ini, lalu membagikannya ke Instagram Story.</p>
      {state !== 'active' && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-950 dark:bg-amber-500/10 dark:text-amber-200">
          <p>{state === 'none' ? `Fitur tambahan ${price}. Desainnya bisa dicoba dulu di sini.` : 'Desain bisa dipilih sekarang. Tombolnya muncul di undangan setelah dibayar.'}</p>
          {state === 'none'
            ? <Link href={`/dashboard/weddings/${weddingId}/fitur`} className={cta}><Camera className="size-4" /> Tambah fitur ini</Link>
            : <Link href={`/dashboard/weddings/${weddingId}/bayar`} className={cta}><CreditCard className="size-4" /> Bayar</Link>}
        </div>
      )}
      <div className="mt-5 grid gap-6 sm:grid-cols-[minmax(0,1fr)_11rem]">
        <div className="space-y-4">
          <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
            <Checkbox checked={active} onCheckedChange={(on) => { setActive(Boolean(on)); setResult(null) }} />Tampilkan di undangan
          </label>
          <DesignPicker value={design} disabled={!active} onChange={(slug) => { setDesign(slug); setResult(null) }} />
          <p className="text-xs text-muted-foreground">
            Nama dan tanggalnya mengikuti undangan.{!text.date && ' Tanggal muncul setelah jadwal acara diisi di langkah Desain.'}
          </p>
        </div>
        <div className={`relative mx-auto aspect-[9/16] w-44 self-start overflow-hidden rounded-2xl border bg-muted ${active ? '' : 'opacity-40'}`}>
          <SampleScene solo={text.solo} />
          <FrameCanvas slug={design} text={text} />
        </div>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button type="button" onClick={save} loading={saving}>Simpan filter</Button>
        {result && <p role="status" className={`text-sm ${result.success ? 'text-emerald-600' : 'text-red-600'}`}>{result.success ? 'Filter tersimpan ✓' : result.error}</p>}
      </div>
    </Card>
  )
}

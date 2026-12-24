'use client'
import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/presentation/dashboard/components/ui/Button'
import { Card } from '@/presentation/dashboard/components/ui/Card'
import { FEATURES, formatPrice, type FeatureKey, type FeaturePrices } from '@/lib/features.shared'
import { updateFeaturesAction } from '../../_actions/wedding.actions'
import { FeaturePicker } from '../../_components/FeaturePicker'

export function FeatureSwitcher({ weddingId, prices, commissions, saved, active, template }: {
  weddingId: string
  prices: FeaturePrices
  /** Hanya untuk reseller */
  commissions?: FeaturePrices
  /** Pilihan tersimpan, termasuk yang sudah lunas */
  saved: FeatureKey[]
  active: FeatureKey[]
  template: { name: string; price: number; paid: boolean }
}) {
  const router = useRouter()
  const [value, setValue] = useState(saved)
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()

  const unpaid = FEATURES.filter((f) => value.includes(f.key) && !active.includes(f.key))
  const featureTotal = unpaid.reduce((sum, f) => sum + prices[f.key], 0)
  const total = (template.paid ? 0 : template.price) + featureTotal
  // Undangannya sudah lunas: yang tersisa hanya membayar tambahannya
  const toPayment = template.paid && featureTotal > 0

  const save = () => startTransition(async () => {
    setError('')
    const res = await updateFeaturesAction(weddingId, value).catch(() => ({ success: false, error: 'Fitur gagal disimpan. Periksa koneksi, lalu coba lagi.' }))
    if (!res.success) return setError(res.error ?? 'Fitur gagal disimpan.')
    router.push(`/dashboard/weddings/${weddingId}/${toPayment ? 'bayar' : 'editor'}`)
    router.refresh()
  })

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <FeaturePicker prices={prices} commissions={commissions} value={value} active={active} onChange={(next) => { setValue(next); setError('') }} />
      <Card className="space-y-4 lg:sticky lg:top-20">
        <h2 className="text-base font-semibold text-slate-800">Rincian harga</h2>
        <dl className="space-y-1.5 text-sm">
          <div className="flex justify-between gap-3">
            <dt className="text-slate-500">Undangan digital, {template.name}</dt>
            <dd className="shrink-0 text-right font-medium text-slate-800">{template.paid ? 'Lunas' : formatPrice(template.price)}</dd>
          </div>
          {FEATURES.filter((f) => active.includes(f.key)).map((f) => (
            <div key={f.key} className="flex justify-between gap-3"><dt className="text-slate-500">{f.name}</dt><dd className="shrink-0 font-medium text-slate-800">Aktif</dd></div>
          ))}
          {unpaid.map((f) => (
            <div key={f.key} className="flex justify-between gap-3"><dt className="text-slate-500">{f.name}</dt><dd className="shrink-0 font-medium text-slate-800">{formatPrice(prices[f.key])}</dd></div>
          ))}
          <div className="flex justify-between gap-3 border-t pt-2 text-base font-semibold text-slate-800"><dt>Total bayar</dt><dd className="shrink-0">Rp {total.toLocaleString('id-ID')}</dd></div>
        </dl>
        {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">{error}</div>}
        <Button type="button" onClick={save} loading={isPending} icon={<ArrowRight className="h-4 w-4" />}>
          {toPayment ? 'Simpan & bayar' : 'Simpan & lanjut ke desain'}
        </Button>
      </Card>
    </div>
  )
}

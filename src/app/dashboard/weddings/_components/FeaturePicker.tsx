'use client'
/** Pilihan fitur tambahan, dipakai saat membuat undangan dan untuk undangan yang sudah ada. */
import { Camera, Check, QrCode } from 'lucide-react'
import { encode } from 'uqr'
import { FrameCanvas } from '@/presentation/components/filter/FrameCanvas'
import { SampleScene } from '@/presentation/components/filter/SampleScene'
import { FEATURES, formatPrice, type FeatureKey, type FeaturePrices } from '@/lib/features.shared'

const ICON: Record<FeatureKey, typeof QrCode> = { qr: QrCode, selfie: Camera }

const qr = encode('AA Printech', { ecc: 'M', border: 0 })
const qrPath = qr.data.flatMap((row, y) => row.flatMap((on, x) => (on ? `M${x} ${y}h1v1h-1z` : []))).join('')

/** Contoh yang dilihat tamu */
const PREVIEW: Record<FeatureKey, React.ReactNode> = {
  qr: (
    <span className="flex w-36 flex-col items-center gap-2 rounded-xl bg-white p-4 text-center text-slate-900 shadow-lg">
      <svg viewBox={`0 0 ${qr.size} ${qr.size}`} className="w-full" shapeRendering="crispEdges"><path d={qrPath} fill="currentColor" /></svg>
      <span className="text-sm font-semibold">Budi Santoso</span>
      <span className="text-xs text-slate-600">Tunjukkan ke petugas</span>
    </span>
  ),
  selfie: (
    <span className="relative block aspect-[9/16] h-56 overflow-hidden rounded-xl shadow-lg">
      <SampleScene />
      <FrameCanvas slug="gapura-emas" scale={0.4} />
    </span>
  ),
}

export function FeaturePicker({ prices, commissions, value, active = [], onChange }: {
  prices: FeaturePrices
  /** Bagian reseller per fitur; hanya dikirim ke reseller */
  commissions?: FeaturePrices
  value: FeatureKey[]
  /** Sudah lunas: tidak bisa dilepas */
  active?: FeatureKey[]
  onChange: (value: FeatureKey[]) => void
}) {
  return (
    <fieldset className="min-w-0 space-y-4">
      <legend className="text-base font-semibold text-foreground">Pilih fitur tambahan</legend>
      <p className="text-sm text-muted-foreground">Boleh dilewati. Fitur bisa ditambah lagi kapan saja, juga setelah undangan terbit.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        {FEATURES.map((f) => {
          const Icon = ICON[f.key]
          const owned = active.includes(f.key)
          const checked = owned || value.includes(f.key)
          return (
            <label
              key={f.key}
              className={`relative flex flex-col gap-3 rounded-xl border-2 bg-card p-5 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary ${
                checked ? 'border-primary' : 'border-border hover:border-muted-foreground/40'
              } ${owned ? '' : 'cursor-pointer'}`}
            >
              <input
                type="checkbox"
                className="sr-only"
                checked={checked}
                disabled={owned}
                onChange={(e) => onChange(e.target.checked ? [...value, f.key] : value.filter((k) => k !== f.key))}
              />
              <span aria-hidden="true" className="-mx-5 -mt-5 mb-2 flex h-64 items-center justify-center rounded-t-[0.6rem] bg-primary/10">{PREVIEW[f.key]}</span>
              <span className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 font-semibold text-foreground"><Icon className="size-5 text-primary" />{f.name}</span>
                <span aria-hidden="true" className={`flex size-6 shrink-0 items-center justify-center rounded-md border-2 ${checked ? 'border-primary bg-primary text-primary-foreground' : 'border-muted-foreground/40'}`}>
                  {checked && <Check className="size-4" />}
                </span>
              </span>
              <span className="text-sm leading-relaxed text-muted-foreground">{f.description}</span>
              <span className="mt-auto pt-1 font-semibold text-foreground">{owned ? 'Sudah aktif' : formatPrice(prices[f.key])}</span>
              {commissions && commissions[f.key] > 0 && <span className="-mt-2 text-sm text-muted-foreground">Komisi Anda <span className="font-medium text-foreground">{formatPrice(commissions[f.key])}</span></span>}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

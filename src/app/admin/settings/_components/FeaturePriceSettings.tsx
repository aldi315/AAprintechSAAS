'use client'

import { useState, useTransition } from 'react'
import { Loader2, Save, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { FEATURES, FEATURE_KEYS, type FeatureKey, type FeaturePrices } from '@/lib/features.shared'
import { saveFeaturePricesAction } from '../_actions/feature-prices.actions'

export function FeaturePriceSettings({ initial }: { initial: FeaturePrices }) {
  const [prices, setPrices] = useState(() => Object.fromEntries(FEATURE_KEYS.map((key) => [key, String(initial[key])])) as Record<FeatureKey, string>)
  const [result, setResult] = useState<{ success: boolean; error?: string } | null>(null)
  const [isPending, startTransition] = useTransition()

  const save = (e: React.FormEvent) => {
    e.preventDefault()
    startTransition(async () => {
      const values = Object.fromEntries(FEATURE_KEYS.map((key) => [key, Number(prices[key] || NaN)])) as FeaturePrices
      setResult(await saveFeaturePricesAction(values).catch(() => ({ success: false, error: 'Harga gagal disimpan. Periksa koneksi, lalu coba lagi.' })))
    })
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center gap-3">
        <div className="rounded-lg bg-primary/10 p-2"><Sparkles className="h-5 w-5 text-primary" /></div>
        <div className="space-y-1">
          <CardTitle className="text-base">Harga Fitur Tambahan</CardTitle>
          <CardDescription className="text-xs">Ditambahkan ke harga template bila pelanggan memilihnya. Isi 0 untuk gratis.</CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={save} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {FEATURES.map((f) => (
              <div key={f.key} className="space-y-2">
                <Label htmlFor={`feature-${f.key}`}>{f.name}</Label>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-muted-foreground">Rp</span>
                  <Input
                    id={`feature-${f.key}`}
                    inputMode="numeric"
                    className="pl-10"
                    value={prices[f.key] && Number(prices[f.key]).toLocaleString('id-ID')}
                    onChange={(e) => { setPrices({ ...prices, [f.key]: e.target.value.replace(/\D/g, '').slice(0, 8) }); setResult(null) }}
                  />
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">Undangan yang sudah memilih fiturnya tetap memakai harga lama. Seluruh harga fitur masuk ke AA Printech, tidak menjadi komisi reseller.</p>
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" disabled={isPending}>{isPending ? <Loader2 className="animate-spin" /> : <Save />} Simpan harga</Button>
            {result && <p role="status" className={`text-sm ${result.success ? 'text-emerald-600' : 'text-red-600'}`}>{result.success ? 'Harga tersimpan ✓' : result.error}</p>}
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

'use client'

import { useOptimistic, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { AlertTriangle, WalletCards } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { useAlert } from '@/presentation/components/ui/AlertProvider'
import type { MidtransMode } from '@/lib/midtrans'
import { setMidtransModeAction, setPaymentMethodAction } from '../_actions/payment-methods.actions'
import { setQrisActiveAction } from '../_actions/qris.actions'

export interface PaymentMethodsState {
  midtrans: boolean
  qris: boolean
  bank: boolean
  midtransMode: MidtransMode
  /** Kunci tiap mode sudah dipasang di server */
  midtransReady: Record<MidtransMode, boolean>
  bankCount: number
}

const MODES: { key: MidtransMode; label: string }[] = [{ key: 'production', label: 'Production' }, { key: 'sandbox', label: 'Sandbox' }]

export function PaymentMethodsSettings({ state }: { state: PaymentMethodsState }) {
  const router = useRouter()
  const { showAlert } = useAlert()
  const [isPending, startTransition] = useTransition()
  const [on, setOn] = useOptimistic({ midtrans: state.midtrans, qris: state.qris, bank: state.bank })

  const change = (key: keyof typeof on, next: boolean) =>
    startTransition(async () => {
      setOn({ ...on, [key]: next })
      const res = await (key === 'qris' ? setQrisActiveAction(next) : setPaymentMethodAction(key, next))
        .catch(() => ({ success: false, error: undefined }))
      if (!res.success) showAlert('Gagal menyimpan', res.error || 'Terjadi kesalahan.', 'error')
      router.refresh()
    })

  const [mode, setMode] = useOptimistic(state.midtransMode)
  const saveMode = (next: MidtransMode) =>
    startTransition(async () => {
      setMode(next)
      const res = await setMidtransModeAction(next).catch(() => ({ success: false, error: undefined }))
      if (!res.success) showAlert('Mode tidak diubah', res.error || 'Terjadi kesalahan.', 'error')
      router.refresh()
    })
  const changeMode = (next: MidtransMode) => {
    if (next === mode) return
    if (next === 'production') return saveMode(next)
    showAlert('Pindah ke sandbox?', 'Pelanggan tidak bisa bayar online selama mode sandbox. Hanya Super Admin yang bisa mencoba pembayaran, dengan uang pura-pura. Berlaku juga di situs yang sedang tayang.', 'confirm', () => saveMode(next))
  }

  const methods = [
    { key: 'midtrans' as const, label: 'Midtrans', ready: state.midtransReady[mode], note: 'Bayar online, lunas otomatis tanpa diperiksa admin.', missing: `Belum bisa dipakai: kunci ${mode} belum dipasang dengan benar di server.` },
    { key: 'qris' as const, label: 'QRIS manual', ready: true, note: 'Pelanggan memindai QRIS Anda lalu mengunggah bukti bayar.', missing: '' },
    { key: 'bank' as const, label: 'Transfer bank', ready: state.bankCount > 0, note: `${state.bankCount} rekening. Pelanggan transfer lalu mengunggah bukti bayar.`, missing: 'Belum bisa dipakai: isi dulu rekening di bawah.' },
  ]
  // Sandbox tidak ditawarkan ke pelanggan
  const noneOffered = !methods.some((m) => m.ready && on[m.key] && !(m.key === 'midtrans' && mode === 'sandbox'))

  return (
    <Card>
      <CardHeader className="flex flex-row items-center gap-3">
        <div className="p-2 bg-primary/10 rounded-lg"><WalletCards className="w-5 h-5 text-primary" /></div>
        <div className="space-y-1">
          <CardTitle className="text-base">Cara Pembayaran</CardTitle>
          <CardDescription className="text-xs">Pilih cara bayar yang tampil di halaman pembayaran undangan.</CardDescription>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <ul className="divide-y">
          {methods.map((m) => (
            <li key={m.key} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 py-3 first:pt-0 last:pb-0">
              <div className="min-w-0 flex-1 space-y-0.5">
                <Label htmlFor={`method-${m.key}`}>{m.label}</Label>
                <p id={`method-${m.key}-note`} className="text-xs text-muted-foreground">{m.ready ? m.note : m.missing}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <span className="text-xs text-muted-foreground">{on[m.key] ? 'Aktif' : 'Nonaktif'}</span>
                <Switch id={`method-${m.key}`} aria-describedby={`method-${m.key}-note`} checked={on[m.key]} disabled={isPending} onCheckedChange={(v) => change(m.key, v)} />
              </div>
              {m.key === 'midtrans' && (
                <div className="w-full space-y-2">
                  <div role="group" aria-label="Mode Midtrans" className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1">
                    {MODES.map(({ key, label }) => (
                      <button key={key} type="button" aria-pressed={mode === key} disabled={isPending || !state.midtransReady[key]} onClick={() => changeMode(key)}
                        className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${mode === key ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground disabled:hover:text-muted-foreground'}`}>
                        {label}{!state.midtransReady[key] && <span className="block text-xs font-normal">Kunci belum dipasang</span>}
                      </button>
                    ))}
                  </div>
                  {mode === 'sandbox' && (
                    <p role="status" className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-500/10 dark:text-amber-300">
                      <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                      Mode uji coba. Hanya Super Admin yang melihat tombol bayar online. Pindahkan ke Production agar pelanggan bisa membayar.
                    </p>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
        {noneOffered && (
          <p role="status" className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-500/10 dark:text-amber-300">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            Tidak ada cara bayar yang bisa dipakai. Pelanggan diminta menghubungi admin, lalu Anda menandai undangannya lunas di menu Undangan.
          </p>
        )}
      </CardContent>
    </Card>
  )
}

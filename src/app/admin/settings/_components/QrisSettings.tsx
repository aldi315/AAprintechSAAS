'use client'

import { useRef, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, QrCode, Upload } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { useAlert } from '@/presentation/components/ui/AlertProvider'
import type { QrisSetting } from '@/lib/qris'
import { setQrisActiveAction, uploadQrisAction } from '../_actions/qris.actions'

export function QrisSettings({ qris }: { qris: QrisSetting }) {
  const router = useRouter()
  const { showAlert } = useAlert()
  const inputRef = useRef<HTMLInputElement>(null)
  const [isPending, startTransition] = useTransition()

  const run = (action: () => Promise<{ success: boolean; error?: string }>) =>
    startTransition(async () => {
      const res = await action().catch(() => ({ success: false, error: undefined }))
      if (!res.success) showAlert('Gagal menyimpan', res.error || 'Terjadi kesalahan.', 'error')
      router.refresh()
    })

  return (
    <Card>
      <CardHeader className="flex flex-row items-center gap-3">
        <div className="p-2 bg-primary/10 rounded-lg"><QrCode className="w-5 h-5 text-primary" /></div>
        <div className="space-y-1">
          <CardTitle className="text-base">QRIS Manual</CardTitle>
          <CardDescription className="text-xs">Pelanggan memindai QRIS ini lalu mengunggah bukti bayar untuk Anda periksa.</CardDescription>
        </div>
      </CardHeader>
      <CardContent className="flex flex-wrap items-start gap-5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={qris.url} alt="QRIS yang dipakai sekarang" className="w-36 rounded-lg border" />
        <div className="min-w-0 flex-1 basis-56 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <Label htmlFor="qris-active">{qris.active ? 'Tampil di halaman pembayaran' : 'Tidak ditampilkan'}</Label>
            <Switch id="qris-active" checked={qris.active} disabled={isPending} onCheckedChange={(on) => run(() => setQrisActiveAction(on))} />
          </div>
          <Button type="button" variant="outline" size="sm" disabled={isPending} onClick={() => inputRef.current?.click()}>
            {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />} Ganti gambar QRIS
          </Button>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            aria-label="Gambar QRIS baru"
            onChange={(e) => {
              const file = e.target.files?.[0]
              e.target.value = ''
              if (!file) return
              const fd = new FormData()
              fd.set('file', file)
              run(() => uploadQrisAction(fd))
            }}
          />
        </div>
      </CardContent>
    </Card>
  )
}

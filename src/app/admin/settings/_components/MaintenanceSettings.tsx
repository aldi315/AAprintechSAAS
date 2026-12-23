'use client'

import { useState, useTransition } from 'react'
import { AlertTriangle } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { useAlert } from '@/presentation/components/ui/AlertProvider'
import { setMaintenanceModeAction } from '../_actions/maintenance.actions'

export function MaintenanceSettings({ initial }: { initial: boolean }) {
  const { showAlert } = useAlert()
  const [on, setOn] = useState(initial)
  const [isPending, startTransition] = useTransition()

  const change = (next: boolean) => {
    setOn(next)
    startTransition(async () => {
      const res = await setMaintenanceModeAction(next).catch(() => ({ success: false, error: undefined }))
      if (!res.success) {
        setOn(!next)
        showAlert('Gagal menyimpan', res.error || 'Terjadi kesalahan.', 'error')
      }
    })
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center gap-3">
        <div className="p-2 bg-amber-500/10 rounded-lg">
          <AlertTriangle className="w-5 h-5 text-amber-500" />
        </div>
        <div className="space-y-1">
          <CardTitle className="text-base">Mode Pemeliharaan</CardTitle>
          <CardDescription className="text-xs">Tutup dashboard sementara saat ada perbaikan.</CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-0.5">
            <Label htmlFor="maintenance-mode">{on ? 'Aktif: hanya Super Admin yang bisa masuk dashboard' : 'Nonaktif'}</Label>
            <p className="text-xs text-muted-foreground">
              Saat aktif, reseller dan pelanggan tidak bisa membuka dashboard dan pendaftaran ditutup. Undangan yang sudah terbit tetap bisa dibuka tamu.
            </p>
          </div>
          <Switch id="maintenance-mode" checked={on} disabled={isPending} onCheckedChange={change} />
        </div>
      </CardContent>
    </Card>
  )
}

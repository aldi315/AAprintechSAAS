'use client'
import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, Power, PowerOff } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAlert } from '@/presentation/components/ui/AlertProvider'
import type { AccessState } from '@/core/entities/subscription.entity'
import { activateTenantAction, deactivateTenantAction } from '../_actions/tenant.actions'

export function TenantActions({ resellerId, state, name }: { resellerId: string; state: AccessState; name: string }) {
  const router = useRouter()
  const { showAlert } = useAlert()
  const [isPending, startTransition] = useTransition()
  const active = state === 'ACTIVE'

  const run = () => {
    startTransition(async () => {
      try {
        const res = await (active ? deactivateTenantAction : activateTenantAction)(resellerId)
        if (!res.success) showAlert('Status belum berubah', res.error ?? 'Coba lagi.', 'error')
      } catch {
        showAlert('Status belum berubah', 'Periksa koneksi internet, lalu coba lagi.', 'error')
      }
      router.refresh()
    })
  }

  return (
    <Button
      variant={active ? 'destructive' : 'default'}
      size="lg"
      disabled={isPending}
      onClick={() => (active
        ? showAlert(`Nonaktifkan ${name}?`, 'Reseller tidak bisa membuka dashboard, dan tokonya disembunyikan. Undangan yang sudah terbit tetap bisa dibuka tamu.', 'confirm', run)
        : run())}
    >
      {isPending ? <Loader2 className="animate-spin" /> : active ? <PowerOff /> : <Power />} {active ? 'Nonaktifkan' : 'Aktifkan'}
    </Button>
  )
}

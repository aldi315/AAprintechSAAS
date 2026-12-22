'use client'
import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, MoreHorizontal } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { AccessState } from '@/core/entities/subscription.entity'
import { activateTenantAction, deactivateTenantAction } from '../_actions/tenant.actions'

export function TenantActions({ resellerId, state, name }: { resellerId: string; state: AccessState; name: string }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const run = (action: (id: string) => Promise<unknown>) => {
    startTransition(async () => {
      await action(resellerId)
      router.refresh()
    })
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-50"
        aria-label={`Aksi untuk ${name}`}
        disabled={isPending}
      >
        {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <MoreHorizontal className="h-4 w-4" />}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        {state === 'ACTIVE' ? (
          <DropdownMenuItem
            variant="destructive"
            onClick={() => {
              if (confirm(`Nonaktifkan ${name}? Reseller tidak bisa membuka dashboard dan Homepage Katalog-nya disembunyikan.`)) {
                run(deactivateTenantAction)
              }
            }}
          >
            Nonaktifkan
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem onClick={() => run(activateTenantAction)}>Aktifkan</DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

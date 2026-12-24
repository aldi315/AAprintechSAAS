'use client'
import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { CalendarPlus, Loader2 } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useAlert } from '@/presentation/components/ui/AlertProvider'
import { extendWedding } from '@/application/actions/wedding.actions'
import { EXTEND_MONTHS, activeLabel, activeUntil, extendFrom, formatDay, type ActivePeriod } from '@/lib/active-period'

export function ExtendDialog({ wedding, name, onClose }: {
  wedding: ActivePeriod & { id: string }
  name: string
  onClose: () => void
}) {
  const router = useRouter()
  const { showAlert } = useAlert()
  const [months, setMonths] = useState<number>(EXTEND_MONTHS[0])
  const [isPending, startTransition] = useTransition()
  const until = activeUntil(wedding)

  const save = (value: number | null) => startTransition(async () => {
    const res = await extendWedding(wedding.id, value, wedding.extendedUntil ? new Date(wedding.extendedUntil).toISOString() : null)
    onClose()
    router.refresh()
    if (res.success) showAlert(value ? 'Masa aktif diperpanjang' : 'Perpanjangan dibatalkan', `Undangan ${name}: ${activeLabel(res.until)}.`, 'success')
    else showAlert('Masa aktif belum berubah', res.error, 'error')
  })

  return (
    <Dialog open onOpenChange={(open) => !open && !isPending && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Perpanjang masa aktif: {name}</DialogTitle>
          <DialogDescription>{until && `${activeLabel(until)}.`} Selama masa aktif, tamu bisa membuka undangan ini.</DialogDescription>
        </DialogHeader>

        <div role="radiogroup" aria-label="Lama perpanjangan" className="grid grid-cols-2 gap-2">
          {EXTEND_MONTHS.map((m) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={m === months}
              onClick={() => setMonths(m)}
              className={`rounded-lg border px-3 py-2.5 text-left ${m === months ? 'border-primary bg-primary/10' : 'border-border hover:bg-muted'}`}
            >
              <span className="block text-sm font-semibold text-foreground">{m} bulan</span>
              <span className="block text-xs text-muted-foreground">sampai {formatDay(extendFrom(until, m))}</span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap justify-end gap-2">
          {wedding.extendedUntil && (
            <Button variant="outline" size="lg" disabled={isPending} onClick={() => save(null)}>Batalkan perpanjangan</Button>
          )}
          <Button size="lg" disabled={isPending} onClick={() => save(months)}>
            {isPending ? <Loader2 className="animate-spin" /> : <CalendarPlus />} Perpanjang
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

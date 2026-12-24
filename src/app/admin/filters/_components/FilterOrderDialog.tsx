'use client'

import { useState, useTransition } from 'react'
import { Loader2 } from 'lucide-react'
import type { FilterOrderRow } from '@/application/queries/filter-order.queries'
import { saveFilterOrder } from '@/application/actions/filter-order.actions'
import { longDate, STORY_FILTERS, type FilterSlug } from '@/lib/story-filters'
import { DesignPicker } from '@/presentation/components/filter/DesignPicker'
import { FrameCanvas, SAMPLE_TEXT } from '@/presentation/components/filter/FrameCanvas'
import { SampleScene } from '@/presentation/components/filter/SampleScene'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export function FilterOrderDialog({ order, onClose, onSaved }: { order: FilterOrderRow | null; onClose: () => void; onSaved: () => void }) {
  const [names, setNames] = useState(order?.names ?? '')
  const [eventDate, setEventDate] = useState(order?.eventDate ?? '')
  const [design, setDesign] = useState<FilterSlug>(order?.design ?? STORY_FILTERS[0].slug)
  const [active, setActive] = useState(order?.active ?? true)
  const [error, setError] = useState('')
  const [saving, startSaving] = useTransition()

  const text = { names: names.trim() || SAMPLE_TEXT.names, date: longDate(eventDate) || SAMPLE_TEXT.date }

  const save = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    startSaving(async () => {
      const res = await saveFilterOrder({ names, eventDate, design, active }, order?.id).catch(() => null)
      if (res?.success) onSaved()
      else setError(res?.error ?? 'Filter gagal disimpan. Periksa koneksi, lalu coba lagi.')
    })
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !saving && onClose()}>
      <DialogContent className="max-h-[96dvh] overflow-y-auto sm:max-w-4xl">
        <DialogHeader><DialogTitle>{order ? `Ubah filter ${order.names}` : 'Buat filter pesanan'}</DialogTitle></DialogHeader>
        <form id="filter-order" onSubmit={save} className="grid gap-6 md:grid-cols-[minmax(0,1fr)_14rem]">
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="filter-names">Nama di filter</Label>
                <Input id="filter-names" required minLength={2} maxLength={40} value={names} onChange={(e) => setNames(e.target.value)} placeholder="Contoh: Raka & Ayu" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="filter-date">Tanggal acara</Label>
                <Input id="filter-date" type="date" required value={eventDate} onChange={(e) => setEventDate(e.target.value)} />
              </div>
            </div>
            {order && <p className="text-xs text-muted-foreground">Link dan QR tetap sama walau nama, tanggal, atau desain diganti.</p>}
            <DesignPicker value={design} onChange={setDesign} />
            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
              <Checkbox checked={active} onCheckedChange={(on) => setActive(Boolean(on))} />Link bisa dibuka tamu
            </label>
          </div>
          <div className="relative mx-auto aspect-[9/16] w-56 overflow-hidden rounded-2xl border bg-muted">
            <SampleScene />
            <FrameCanvas slug={design} text={text} />
          </div>
        </form>
        <DialogFooter className="items-center">
          {error && <p role="alert" className="mr-auto text-sm text-destructive">{error}</p>}
          <Button type="button" variant="outline" onClick={onClose} disabled={saving}>Batal</Button>
          <Button type="submit" form="filter-order" disabled={saving}>{saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{saving ? 'Menyimpan…' : 'Simpan filter'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

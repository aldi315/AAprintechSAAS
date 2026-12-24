'use client'
/**
 * Dialog ubah harga beberapa template sekaligus. Kolom yang dikosongkan tidak diubah.
 */
import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const digitsOnly = (v: string) => v.replace(/[^\d]/g, '').slice(0, 9)
const pretty = (v: string) => (v ? Number(v).toLocaleString('id-ID') : '')

export function BulkPriceDialog({
  count,
  onClose,
  onSave,
}: {
  count: number
  onClose: () => void
  onSave: (prices: { price?: number; resellerPrice?: number }) => Promise<string | null>
}) {
  const [price, setPrice] = useState('')
  const [resellerPrice, setResellerPrice] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!price && !resellerPrice) {
      setError('Isi minimal satu harga.')
      return
    }
    setSaving(true)
    setError('')
    const err = await onSave({
      price: price ? Number(price) : undefined,
      resellerPrice: resellerPrice ? Number(resellerPrice) : undefined,
    })
    setSaving(false)
    if (err) setError(err)
  }

  const field = (id: string, label: string, value: string, set: (v: string) => void, hint: string) => (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex items-center rounded-md border border-input focus-within:ring-2 focus-within:ring-ring/30">
        <span className="pl-3 text-sm text-muted-foreground">Rp</span>
        <Input
          id={id}
          inputMode="numeric"
          autoComplete="off"
          placeholder="Tidak diubah"
          value={pretty(value)}
          onChange={(e) => set(digitsOnly(e.target.value))}
          className="border-0 shadow-none focus-visible:ring-0"
        />
      </div>
      <p className="text-xs text-muted-foreground">{hint}</p>
    </div>
  )

  return (
    <Dialog open onOpenChange={(open) => !open && !saving && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Ubah harga {count} template</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          {field('bulk-price', 'Harga publik', price, setPrice, 'Dibayar pelanggan AA Printech, juga pelanggan reseller yang belum menentukan harga jualnya. Isi 0 untuk gratis.')}
          {field('bulk-reseller-price', 'Harga reseller', resellerPrice, setResellerPrice, 'Bagian AA Printech dari undangan pelanggan reseller; selisih dengan harga jual menjadi komisi reseller. Harga jual reseller tidak bisa lebih rendah dari ini.')}
          <p className="text-xs text-muted-foreground">Kosongkan kolom yang tidak ingin diubah.</p>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose} disabled={saving}>Batal</Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Simpan harga
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

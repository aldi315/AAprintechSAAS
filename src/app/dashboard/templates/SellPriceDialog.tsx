'use client'
/** Atur harga jual satu atau beberapa template milik reseller. */
import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { saveSellPricesAction } from './_actions/price.actions'
import type { GalleryTemplate } from './TemplateGallery'

const rupiah = (n: number) => (n > 0 ? `Rp ${n.toLocaleString('id-ID')}` : 'Gratis')

export function SellPriceDialog({ templates, onClose, onSaved }: { templates: GalleryTemplate[]; onClose: () => void; onSaved: (message: string) => void }) {
  const one = templates.length === 1 ? templates[0] : null
  const [value, setValue] = useState(one?.pricing?.own != null ? String(one.pricing.sell) : '')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const lowest = Math.max(...templates.map((t) => t.price))
  const hasOwn = templates.some((t) => t.pricing?.own != null)

  const save = async (price: number | null) => {
    setSaving(true)
    setError('')
    const res = await saveSellPricesAction(templates.map((t) => t.id), price)
      .catch(() => ({ success: false as const, error: 'Harga gagal disimpan. Periksa koneksi internet, lalu coba lagi.' }))
    setSaving(false)
    if (!res.success) return setError(res.error)
    onSaved(price === null ? `${res.count} template kembali ke harga publik.` : `Harga jual ${res.count} template menjadi ${rupiah(price)}.`)
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !saving && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{one ? `Harga jual ${one.name}` : `Harga jual ${templates.length} template`}</DialogTitle>
          <DialogDescription>Tampil di toko Anda dan dibayar pelanggan ke AA Printech. Selisihnya dengan harga reseller menjadi komisi Anda. Undangan yang sudah dibuat tidak berubah harganya.</DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (value) save(Number(value))
            else setError('Isi harga jual dulu.')
          }}
          className="space-y-4"
        >
          {one?.pricing && (
            <dl className="space-y-1 rounded-lg bg-muted px-3 py-2 text-sm">
              <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Harga reseller</dt><dd className="font-medium">{rupiah(one.price)}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Harga publik</dt><dd className="font-medium">{rupiah(one.pricing.public)}</dd></div>
              <div className="flex justify-between gap-3 border-t pt-1"><dt className="text-muted-foreground">Komisi Anda</dt><dd className="font-semibold">{`Rp ${Math.max(0, (value ? Number(value) : one.pricing.sell) - one.price).toLocaleString('id-ID')}`}</dd></div>
            </dl>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="sell-price">Harga jual</Label>
            <div className="flex items-center rounded-md border border-input focus-within:ring-2 focus-within:ring-ring/30">
              <span className="pl-3 text-sm text-muted-foreground">Rp</span>
              <Input
                id="sell-price"
                inputMode="numeric"
                autoComplete="off"
                value={value ? Number(value).toLocaleString('id-ID') : ''}
                onChange={(e) => setValue(e.target.value.replace(/\D/g, '').slice(0, 9))}
                aria-describedby="sell-price-hint"
                aria-invalid={Boolean(error)}
                className="border-0 shadow-none focus-visible:ring-0"
              />
            </div>
            <p id="sell-price-hint" className="text-xs text-muted-foreground">
              {lowest > 0 ? `Minimal ${rupiah(lowest)}, sesuai harga reseller${one ? '' : ' tertinggi di antara pilihan ini'}.` : 'Isi 0 untuk gratis.'}
            </p>
          </div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <DialogFooter>
            {hasOwn && <Button type="button" variant="outline" onClick={() => save(null)} disabled={saving}>Pakai harga publik</Button>}
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="animate-spin" />}
              Simpan harga
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

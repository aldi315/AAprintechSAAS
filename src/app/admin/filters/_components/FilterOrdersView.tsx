'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Check, Copy, Edit2, ExternalLink, Plus, QrCode, Search, Trash2 } from 'lucide-react'
import type { FilterOrderRow } from '@/application/queries/filter-order.queries'
import { deleteFilterOrder } from '@/application/actions/filter-order.actions'
import { copyText } from '@/lib/copy-text'
import { filterOrderPath, longDate } from '@/lib/story-filters'
import { FrameCanvas } from '@/presentation/components/filter/FrameCanvas'
import { SampleScene } from '@/presentation/components/filter/SampleScene'
import { GuestQr } from '@/presentation/components/GuestQr'
import { useAlert } from '@/presentation/components/ui/AlertProvider'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { FilterOrderDialog } from './FilterOrderDialog'

export function FilterOrdersView({ orders, baseUrl }: { orders: FilterOrderRow[]; baseUrl: string }) {
  const router = useRouter()
  const { showAlert } = useAlert()
  const [search, setSearch] = useState('')
  const [copied, setCopied] = useState('')
  /** null = tertutup, 'new' = filter baru */
  const [editing, setEditing] = useState<FilterOrderRow | 'new' | null>(null)

  const query = search.trim().toLowerCase()
  const visible = orders.filter((o) => !query || o.names.toLowerCase().includes(query) || o.designName.toLowerCase().includes(query))

  const copy = async (o: FilterOrderRow) => {
    try {
      await copyText(baseUrl + filterOrderPath(o.slug))
      setCopied(o.id)
      setTimeout(() => setCopied((id) => (id === o.id ? '' : id)), 2000)
    } catch {
      showAlert('Gagal menyalin', 'Tekan "Buka", lalu salin alamatnya dari browser.', 'error')
    }
  }

  const remove = (o: FilterOrderRow) =>
    showAlert('Hapus filter?', `Filter "${o.names}" dihapus permanen. Link dan QR yang sudah dibagikan tidak bisa dibuka lagi.`, 'confirm', async () => {
      const res = await deleteFilterOrder(o.id)
      if (!res.success) showAlert('Gagal menghapus', res.error, 'error')
      router.refresh()
    })

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Filter Selfie</h1>
          <p className="mt-1 text-sm text-muted-foreground">Buat filter untuk pemesan, lalu kirim link atau QR-nya. Hasil fotonya tanpa tanda contoh.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <a href="/filter-selfie" target="_blank" rel="noopener noreferrer"><ExternalLink className="mr-2 h-4 w-4" />Buka katalog</a>
          </Button>
          <Button onClick={() => setEditing('new')}><Plus className="mr-2 h-4 w-4" />Buat filter</Button>
        </div>
      </div>

      {orders.length > 0 && (
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari nama atau desain" aria-label="Cari filter" className="pl-9" />
        </div>
      )}

      {visible.length === 0 ? (
        <div className="rounded-xl border border-dashed px-6 py-16 text-center text-sm text-muted-foreground">
          {orders.length === 0 ? 'Belum ada filter pesanan. Tekan "Buat filter" setelah ada yang memesan.' : 'Tidak ada filter yang cocok dengan pencarian ini.'}
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-4 lg:grid-cols-2 2xl:grid-cols-3">
          {visible.map((o) => (
            <li key={o.id} className="flex gap-4 rounded-xl border bg-card p-4">
              <div className="relative aspect-[9/16] w-28 shrink-0 self-start overflow-hidden rounded-lg bg-muted">
                <SampleScene />
                <FrameCanvas slug={o.design} text={{ names: o.names, date: longDate(o.eventDate) }} scale={0.3} />
              </div>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="min-w-0 break-words font-semibold text-foreground">{o.names}</h2>
                  <Badge variant={o.active ? 'default' : 'secondary'}>{o.active ? 'Aktif' : 'Nonaktif'}</Badge>
                </div>
                <p className="mt-0.5 text-sm text-muted-foreground">{o.designName} · {longDate(o.eventDate)}</p>
                <p className="mt-1 break-all text-xs text-muted-foreground">{baseUrl.replace(/^https?:\/\//, '')}{filterOrderPath(o.slug)}</p>
                <div className="mt-auto grid grid-cols-2 gap-2 pt-3">
                  <Button size="sm" onClick={() => copy(o)}>{copied === o.id ? <Check className="mr-1.5 h-4 w-4" /> : <Copy className="mr-1.5 h-4 w-4" />}{copied === o.id ? 'Tersalin' : 'Salin link'}</Button>
                  <GuestQr name={o.names} code={baseUrl + filterOrderPath(o.slug)} canDownload className={buttonVariants({ variant: 'outline', size: 'sm' })}><QrCode className="mr-1.5 h-4 w-4" />QR</GuestQr>
                  <Button asChild variant="outline" size="sm"><a href={filterOrderPath(o.slug)} target="_blank" rel="noopener noreferrer"><ExternalLink className="mr-1.5 h-4 w-4" />Buka</a></Button>
                  <Button variant="outline" size="sm" onClick={() => setEditing(o)}><Edit2 className="mr-1.5 h-4 w-4" />Ubah</Button>
                  <Button variant="outline" size="sm" onClick={() => remove(o)} className="col-span-2 hover:bg-destructive/10 hover:text-destructive"><Trash2 className="mr-1.5 h-4 w-4" />Hapus</Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <FilterOrderDialog
          order={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); router.refresh() }}
        />
      )}
    </div>
  )
}

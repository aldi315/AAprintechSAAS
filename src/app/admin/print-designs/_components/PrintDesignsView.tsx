'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { BookOpen, Edit2, ExternalLink, Plus, Search, Trash2 } from 'lucide-react'
import type { PrintDesignRow } from '@/application/queries/print-design.queries'
import { deletePrintDesign } from '@/application/actions/print-design.actions'
import { useAlert } from '@/presentation/components/ui/AlertProvider'
import { FilterSelect } from '@/presentation/backoffice/FilterSelect'
import { Flipbook } from '@/presentation/components/print/Flipbook'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { PrintDesignDialog } from './PrintDesignDialog'

export function PrintDesignsView({ designs }: { designs: PrintDesignRow[] }) {
  const router = useRouter()
  const { showAlert } = useAlert()
  const [search, setSearch] = useState('')
  const [series, setSeries] = useState('all')
  const [status, setStatus] = useState('all')
  /** null = tertutup, 'new' = desain baru */
  const [editing, setEditing] = useState<PrintDesignRow | 'new' | null>(null)
  const [viewing, setViewing] = useState<PrintDesignRow | null>(null)

  const allSeries = useMemo(() => [...new Set(designs.map((d) => d.series))], [designs])
  const query = search.trim().toLowerCase()
  const visible = designs.filter((d) =>
    (!query || d.name.toLowerCase().includes(query) || d.series.toLowerCase().includes(query)) &&
    (series === 'all' || d.series === series) &&
    (status === 'all' || d.active === (status === 'active')))

  const remove = (d: PrintDesignRow) =>
    showAlert('Hapus desain?', `"${d.name}" dihapus permanen dari katalog undangan cetak. Gambarnya tetap ada di menu Media.`, 'confirm', async () => {
      const res = await deletePrintDesign(d.id)
      if (!res.success) showAlert('Gagal menghapus', res.error, 'error')
      router.refresh()
    })

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Undangan Cetak</h1>
          <p className="mt-1 text-sm text-muted-foreground">Desain yang tampil di katalog undangan cetak dan dibuka sebagai flipbook.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <a href="/undangan-cetak" target="_blank" rel="noopener noreferrer"><ExternalLink className="mr-2 h-4 w-4" />Buka katalog</a>
          </Button>
          <Button onClick={() => setEditing('new')}><Plus className="mr-2 h-4 w-4" />Tambah desain</Button>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari nama atau seri" aria-label="Cari desain" className="pl-9" />
        </div>
        <FilterSelect label="Seri" value={series} onChange={setSeries} className="sm:w-60" options={[{ value: 'all', label: 'Semua seri' }, ...allSeries.map((s) => ({ value: s, label: s }))]} />
        <FilterSelect label="Status" value={status} onChange={setStatus} options={[{ value: 'all', label: 'Semua status' }, { value: 'active', label: 'Tampil' }, { value: 'hidden', label: 'Disembunyikan' }]} />
      </div>

      {visible.length === 0 ? (
        <div className="rounded-xl border border-dashed px-6 py-16 text-center text-sm text-muted-foreground">
          {designs.length === 0 ? 'Belum ada desain. Tekan "Tambah desain" untuk mengunggah yang pertama.' : 'Tidak ada desain yang cocok dengan pencarian ini.'}
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {visible.map((d) => (
            <li key={d.id} className="flex flex-col overflow-hidden rounded-xl border bg-card">
              <div className="relative aspect-square bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={d.coverImage} alt="" loading="lazy" className="h-full w-full object-contain" />
                <Badge variant={d.active ? 'default' : 'secondary'} className="absolute left-3 top-3 shadow-sm">{d.active ? 'Tampil' : 'Disembunyikan'}</Badge>
              </div>
              <div className="flex flex-1 flex-col p-4">
                <h2 className="font-semibold text-foreground">{d.name}</h2>
                <p className="text-sm text-muted-foreground">{d.series} · {d.pages.length} gambar halaman</p>
                <div className="mt-4 grid grid-cols-3 gap-2">
                  <Button variant="outline" size="sm" onClick={() => setViewing(d)} disabled={d.pages.length === 0}><BookOpen className="mr-1.5 h-4 w-4" />Lihat</Button>
                  <Button variant="outline" size="sm" onClick={() => setEditing(d)}><Edit2 className="mr-1.5 h-4 w-4" />Ubah</Button>
                  <Button variant="outline" size="sm" onClick={() => remove(d)} className="hover:bg-destructive/10 hover:text-destructive"><Trash2 className="mr-1.5 h-4 w-4" />Hapus</Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <PrintDesignDialog
          design={editing === 'new' ? null : editing}
          series={allSeries}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); router.refresh() }}
        />
      )}
      <Dialog open={viewing !== null} onOpenChange={(open) => !open && setViewing(null)}>
        <DialogContent className="max-h-[96dvh] overflow-y-auto sm:max-w-4xl">
          <DialogHeader><DialogTitle>{viewing?.name}</DialogTitle></DialogHeader>
          {viewing && <Flipbook pages={viewing.pages} fold={viewing.fold} title={viewing.name} />}
        </DialogContent>
      </Dialog>
    </div>
  )
}

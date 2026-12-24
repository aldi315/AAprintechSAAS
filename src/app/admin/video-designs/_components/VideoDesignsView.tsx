'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Edit2, ExternalLink, Play, Plus, Search, Trash2 } from 'lucide-react'
import type { VideoDesignRow } from '@/application/queries/video-design.queries'
import { deleteVideoDesign } from '@/application/actions/video-design.actions'
import { clock, videoPrice } from '@/lib/video-design'
import { useAlert } from '@/presentation/components/ui/AlertProvider'
import { FilterSelect } from '@/presentation/backoffice/FilterSelect'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { VideoDesignDialog } from './VideoDesignDialog'

export function VideoDesignsView({ designs }: { designs: VideoDesignRow[] }) {
  const router = useRouter()
  const { showAlert } = useAlert()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [status, setStatus] = useState('all')
  /** null = tertutup, 'new' = desain baru */
  const [editing, setEditing] = useState<VideoDesignRow | 'new' | null>(null)
  const [viewing, setViewing] = useState<VideoDesignRow | null>(null)

  const categories = useMemo(() => [...new Set(designs.map((d) => d.category))].sort((a, b) => a.localeCompare(b, 'id')), [designs])
  const query = search.trim().toLowerCase()
  const visible = designs.filter((d) =>
    (!query || d.name.toLowerCase().includes(query) || d.category.toLowerCase().includes(query)) &&
    (category === 'all' || d.category === category) &&
    (status === 'all' || d.active === (status === 'active')))

  const remove = (d: VideoDesignRow) =>
    showAlert('Hapus undangan video?', `"${d.name}" dihapus permanen dari katalog. File videonya tetap ada di menu Media.`, 'confirm', async () => {
      const res = await deleteVideoDesign(d.id)
      if (!res.success) showAlert('Gagal menghapus', res.error, 'error')
      router.refresh()
    })

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Undangan Video</h1>
          <p className="mt-1 text-sm text-muted-foreground">Contoh video yang tampil di katalog. Menu Undangan Video di beranda muncul setelah ada video yang tampil.</p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Button asChild variant="outline">
            <a href="/undangan-video" target="_blank" rel="noopener noreferrer"><ExternalLink className="mr-2 h-4 w-4" />Buka katalog</a>
          </Button>
          <Button onClick={() => setEditing('new')}><Plus className="mr-2 h-4 w-4" />Tambah video</Button>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari nama atau kategori" aria-label="Cari video" className="pl-9" />
        </div>
        <FilterSelect label="Kategori" value={category} onChange={setCategory} className="sm:w-60" options={[{ value: 'all', label: 'Semua kategori' }, ...categories.map((c) => ({ value: c, label: c }))]} />
        <FilterSelect label="Status" value={status} onChange={setStatus} options={[{ value: 'all', label: 'Semua status' }, { value: 'active', label: 'Tampil' }, { value: 'hidden', label: 'Disembunyikan' }]} />
      </div>

      {visible.length === 0 ? (
        <div className="rounded-xl border border-dashed px-6 py-16 text-center text-sm text-muted-foreground">
          {designs.length === 0 ? 'Belum ada video. Tekan "Tambah video" untuk mengunggah yang pertama.' : 'Tidak ada video yang cocok dengan pencarian ini.'}
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {visible.map((d) => (
            <li key={d.id} className="flex flex-col overflow-hidden rounded-xl border bg-card">
              <div className="relative aspect-square bg-[#24170A]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={d.coverImage} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-contain" />
                <Badge variant={d.active ? 'default' : 'secondary'} className="absolute left-3 top-3 shadow-sm">{d.active ? 'Tampil' : 'Disembunyikan'}</Badge>
              </div>
              <div className="flex flex-1 flex-col p-4">
                <h2 className="font-semibold text-foreground">{d.name}</h2>
                <p className="text-sm text-muted-foreground">{d.category}, durasi {clock(d.duration)}</p>
                <p className="mt-1 text-sm font-medium text-foreground">{videoPrice(d.price)}</p>
                <div className="mt-4 grid grid-cols-3 gap-2">
                  <Button variant="outline" size="sm" onClick={() => setViewing(d)}><Play className="mr-1.5 h-4 w-4" />Putar</Button>
                  <Button variant="outline" size="sm" onClick={() => setEditing(d)}><Edit2 className="mr-1.5 h-4 w-4" />Ubah</Button>
                  <Button variant="outline" size="sm" onClick={() => remove(d)} className="hover:bg-destructive/10 hover:text-destructive"><Trash2 className="mr-1.5 h-4 w-4" />Hapus</Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <VideoDesignDialog
          design={editing === 'new' ? null : editing}
          categories={categories}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); router.refresh() }}
        />
      )}
      <Dialog open={viewing !== null} onOpenChange={(open) => !open && setViewing(null)}>
        <DialogContent className="max-h-[96dvh] overflow-y-auto sm:max-w-3xl">
          <DialogHeader><DialogTitle>{viewing?.name}</DialogTitle></DialogHeader>
          {viewing && <video src={viewing.videoUrl} poster={viewing.coverImage} controls autoPlay playsInline className="max-h-[78dvh] w-full rounded-lg bg-black" />}
        </DialogContent>
      </Dialog>
    </div>
  )
}

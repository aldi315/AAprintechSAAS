'use client'

import { useState } from 'react'
import { ArrowDown, ArrowUp, Library, Loader2, Trash2, Upload } from 'lucide-react'
import type { PrintDesignRow } from '@/application/queries/print-design.queries'
import { savePrintDesign } from '@/application/actions/print-design.actions'
import { uploadImage } from '@/application/actions/upload.actions'
import { MediaLibraryModal } from '@/app/admin/templates/_components/MediaLibraryModal'
import { FOLDS, MAX_PAGES, PRINT_SERIES, type Fold, type PrintPage } from '@/lib/print-design'
import { Flipbook } from '@/presentation/components/print/Flipbook'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const MAX_BYTES = 5 * 1024 * 1024

/** Ukuran asli gambar menentukan mana sampul dan mana bagian dalam yang terbentang */
const measure = (url: string) =>
  new Promise<PrintPage>((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve({ url, width: img.naturalWidth, height: img.naturalHeight })
    img.onerror = () => reject(new Error('Gambar tidak bisa dibuka. Coba gambar lain.'))
    img.src = url
  })

async function upload(file: File): Promise<string> {
  if (file.size > MAX_BYTES) throw new Error(`"${file.name}" lebih dari 5 MB. Perkecil dulu, lalu unggah lagi.`)
  const data = new FormData()
  data.append('file', file)
  const res = await uploadImage(data)
  if (!res.success || !res.url) throw new Error(`"${file.name}": ${res.error ?? 'gagal diunggah.'}`)
  return res.url
}

export function PrintDesignDialog({ design, series, onClose, onSaved }: { design: PrintDesignRow | null; series: string[]; onClose: () => void; onSaved: () => void }) {
  const [name, setName] = useState(design?.name ?? '')
  const [seri, setSeri] = useState(design?.series ?? '')
  const [description, setDescription] = useState(design?.description ?? '')
  const [cover, setCover] = useState(design?.coverImage ?? '')
  const [pages, setPages] = useState<PrintPage[]>(design?.pages ?? [])
  const [fold, setFold] = useState<Fold>(design?.fold ?? 'side')
  const [active, setActive] = useState(design?.active ?? true)
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [library, setLibrary] = useState<'cover' | 'page' | null>(null)

  const run = async (label: string, work: () => Promise<void>) => {
    setBusy(label)
    setError(null)
    try { await work() } catch (err) { setError(err instanceof Error ? err.message : 'Terjadi kesalahan. Coba lagi.') } finally { setBusy(null) }
  }

  const addPages = (files: File[]) => run('Mengunggah…', async () => {
    if (pages.length + files.length > MAX_PAGES) throw new Error(`Maksimal ${MAX_PAGES} gambar halaman.`)
    for (const file of files) {
      // Dibaca dari file aslinya, jadi file rusak ketahuan sebelum diunggah
      const local = URL.createObjectURL(file)
      const size = await measure(local).finally(() => URL.revokeObjectURL(local))
      const url = await upload(file)
      setPages((p) => [...p, { ...size, url }])
    }
  })
  const pickCover = (file: File) => run('Mengunggah…', async () => setCover(await upload(file)))
  const pickFromLibrary = (url: string) => {
    if (library === 'cover') setCover(url)
    else void run('Membuka gambar…', async () => {
      if (pages.length >= MAX_PAGES) throw new Error(`Maksimal ${MAX_PAGES} gambar halaman.`)
      const page = await measure(url)
      setPages((p) => [...p, page])
    })
  }
  const move = (i: number, by: number) => setPages((p) => {
    const next = [...p]
    ;[next[i], next[i + by]] = [next[i + by], next[i]]
    return next
  })

  const save = (e: React.FormEvent) => {
    e.preventDefault()
    void run('Menyimpan…', async () => {
      if (pages.length === 0) throw new Error('Unggah minimal 1 gambar halaman.')
      const coverImage = cover || pages[0].url
      const res = await savePrintDesign({ name, series: seri, description, coverImage, pages, fold, active }, design?.id)
      if (!res.success) throw new Error(res.error)
      onSaved()
    })
  }

  const picker = (label: string, multiple: boolean, onFiles: (files: File[]) => void) => (
    <Button type="button" variant="outline" size="sm" asChild>
      <label className={busy ? 'pointer-events-none opacity-50' : 'cursor-pointer'}>
        <Upload className="mr-1.5 h-4 w-4" />{label}
        <input
          type="file" accept="image/jpeg,image/png,image/webp" multiple={multiple} className="sr-only" disabled={!!busy}
          onChange={(e) => { const files = [...(e.target.files ?? [])]; e.target.value = ''; if (files.length) onFiles(files) }}
        />
      </label>
    </Button>
  )
  const libraryButton = (target: 'cover' | 'page') => (
    <Button type="button" variant="outline" size="sm" disabled={!!busy} onClick={() => setLibrary(target)}><Library className="mr-1.5 h-4 w-4" />Pilih dari Media</Button>
  )

  return (
    <>
      <Dialog open onOpenChange={(open) => !open && !busy && onClose()}>
        <DialogContent className="max-h-[96dvh] overflow-y-auto sm:max-w-5xl">
          <DialogHeader><DialogTitle>{design ? `Ubah ${design.name}` : 'Tambah desain cetak'}</DialogTitle></DialogHeader>
          <form id="print-design" onSubmit={save} className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="print-name">Nama desain</Label>
                <Input id="print-name" required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} placeholder="Contoh: Surat Undang AA 01" />
                {design && <p className="text-xs text-muted-foreground">Alamat halaman mengikuti nama. Bila nama diganti, tautan lama tidak berlaku lagi.</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="print-series">Seri</Label>
                <Input id="print-series" required maxLength={60} list="print-series-list" value={seri} onChange={(e) => setSeri(e.target.value)} placeholder="Pilih atau tulis seri baru" />
                <datalist id="print-series-list">{[...new Set([...PRINT_SERIES, ...series])].map((s) => <option key={s} value={s} />)}</datalist>
              </div>
              <div className="space-y-2">
                <Label htmlFor="print-description">Keterangan (boleh kosong)</Label>
                <textarea
                  id="print-description" rows={3} maxLength={1000} value={description} onChange={(e) => setDescription(e.target.value)}
                  placeholder="Contoh: ukuran, jenis kertas, dan model lipatan"
                  className="w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                />
              </div>
              <fieldset className="space-y-2">
                <legend className="text-sm font-medium">Undangan dibuka</legend>
                {FOLDS.map((f) => (
                  <label key={f.value} className="flex min-h-8 cursor-pointer items-center gap-2 text-sm">
                    <input type="radio" name="fold" checked={fold === f.value} onChange={() => setFold(f.value)} className="h-4 w-4 accent-[#B8860B]" />{f.label}
                  </label>
                ))}
              </fieldset>
              <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
                <Checkbox checked={active} onCheckedChange={(on) => setActive(Boolean(on))} />Tampilkan di katalog
              </label>
            </div>

            <div className="space-y-5">
              <div className="space-y-2">
                <p className="text-sm font-medium">Gambar di katalog</p>
                <div className="flex items-center gap-3">
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg border bg-muted">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {(cover || pages[0]) && <img src={cover || pages[0].url} alt="" className="h-full w-full object-contain" />}
                  </div>
                  <div className="flex flex-wrap gap-2">{picker(cover ? 'Ganti gambar' : 'Unggah gambar', false, (f) => pickCover(f[0]))}{libraryButton('cover')}</div>
                </div>
                <p className="text-xs text-muted-foreground">Bila kosong, dipakai gambar halaman pertama.</p>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-medium">Halaman flipbook</p>
                <p className="text-xs text-muted-foreground">Urutkan: sampul depan, bagian dalam, lalu sampul belakang. Bagian dalam cukup satu gambar terbentang. Maksimal 5 MB per gambar.</p>
                {pages.length > 0 && (
                  <ol className="space-y-2">
                    {pages.map((p, i) => (
                      <li key={`${p.url}-${i}`} className="flex items-center gap-3 rounded-lg border p-2">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={p.url} alt="" className="h-14 w-16 shrink-0 rounded bg-muted object-contain" />
                        <span className="min-w-0 flex-1 text-sm">Gambar {i + 1}<span className="block text-xs text-muted-foreground">{p.width} × {p.height}</span></span>
                        <Button type="button" variant="ghost" size="sm" disabled={!!busy || i === 0} onClick={() => move(i, -1)}><ArrowUp className="mr-1 h-4 w-4" />Naik</Button>
                        <Button type="button" variant="ghost" size="sm" disabled={!!busy || i === pages.length - 1} onClick={() => move(i, 1)}><ArrowDown className="mr-1 h-4 w-4" />Turun</Button>
                        <Button type="button" variant="ghost" size="icon-sm" disabled={!!busy} onClick={() => setPages((all) => all.filter((_, n) => n !== i))} aria-label={`Buang gambar ${i + 1}`} title="Buang"><Trash2 className="h-4 w-4" /></Button>
                      </li>
                    ))}
                  </ol>
                )}
                <div className="flex flex-wrap gap-2">{picker('Unggah halaman', true, addPages)}{libraryButton('page')}</div>
              </div>
            </div>

            {pages.length > 0 && (
              <div className="space-y-2 lg:col-span-2">
                <p className="text-sm font-medium">Hasil flipbook</p>
                <Flipbook key={`${fold}-${pages.map((p) => p.url).join()}`} pages={pages} fold={fold} title={name || 'Desain baru'} />
              </div>
            )}
          </form>
          <DialogFooter className="items-center">
            {error && <p role="alert" className="mr-auto text-sm text-destructive">{error}</p>}
            <Button type="button" variant="outline" onClick={onClose} disabled={!!busy}>Batal</Button>
            <Button type="submit" form="print-design" disabled={!!busy}>
              {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{busy ?? 'Simpan desain'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <MediaLibraryModal isOpen={library !== null} onClose={() => setLibrary(null)} onSelect={pickFromLibrary} />
    </>
  )
}

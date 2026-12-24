'use client'

import { useEffect, useRef, useState } from 'react'
import { Camera, Library, Loader2, Upload } from 'lucide-react'
import type { VideoDesignRow } from '@/application/queries/video-design.queries'
import { saveVideoDesign } from '@/application/actions/video-design.actions'
import { uploadImage } from '@/application/actions/upload.actions'
import { MediaLibraryModal } from '@/app/admin/templates/_components/MediaLibraryModal'
import { shrinkPhoto } from '@/lib/shrink-photo'
import { clock, MAX_VIDEO_MB, MAX_VIDEO_SIZE, VIDEO_CATEGORIES } from '@/lib/video-design'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { grabFrame, readVideo, sendVideo } from './read-video'

async function uploadCover(file: File): Promise<string> {
  const data = new FormData()
  data.append('file', await shrinkPhoto(file))
  const res = await uploadImage(data)
  if (!res.success || !res.url) throw new Error(res.error ?? 'Gambar gagal diunggah.')
  return res.url
}

export function VideoDesignDialog({ design, categories, onClose, onSaved }: { design: VideoDesignRow | null; categories: string[]; onClose: () => void; onSaved: () => void }) {
  const [name, setName] = useState(design?.name ?? '')
  const [category, setCategory] = useState(design?.category ?? '')
  const [price, setPrice] = useState(design?.price ? String(design.price) : '')
  const [description, setDescription] = useState(design?.description ?? '')
  const [video, setVideo] = useState(design && { url: design.videoUrl, width: design.width, height: design.height, duration: design.duration })
  const [cover, setCover] = useState(design?.coverImage ?? '')
  const [active, setActive] = useState(design?.active ?? true)
  /** File yang baru dipilih, diputar dari komputer admin supaya gambarnya bisa diambil */
  const [local, setLocal] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [library, setLibrary] = useState(false)
  const player = useRef<HTMLVideoElement>(null)

  useEffect(() => () => { if (local) URL.revokeObjectURL(local) }, [local])

  const run = async (label: string, work: () => Promise<void>) => {
    setBusy(label)
    setError(null)
    try { await work() } catch (err) { setError(err instanceof Error ? err.message : 'Terjadi kesalahan. Coba lagi.') } finally { setBusy(null) }
  }

  const pickVideo = (file: File) => run('Membuka video…', async () => {
    if (file.size > MAX_VIDEO_SIZE) throw new Error(`Video ini ${Math.ceil(file.size / 1024 / 1024)} MB. Maksimal ${MAX_VIDEO_MB} MB, jadi perkecil dulu.`)
    const url = URL.createObjectURL(file)
    try {
      // Dibaca dulu dari file aslinya, jadi video yang tidak bisa diputar ketahuan sebelum diunggah
      const info = await readVideo(url)
      setBusy('Mengunggah 0%')
      const [remote, coverUrl] = await Promise.all([
        sendVideo(file, (p) => setBusy(p < 100 ? `Mengunggah ${p}%` : 'Menyimpan video…')),
        uploadCover(info.cover),
      ])
      setVideo({ url: remote, width: info.width, height: info.height, duration: info.duration })
      setCover(coverUrl)
      setLocal(url)
    } catch (err) {
      URL.revokeObjectURL(url)
      throw err
    }
  })

  const save = (e: React.FormEvent) => {
    e.preventDefault()
    void run('Menyimpan…', async () => {
      if (!video) throw new Error('Unggah videonya dulu.')
      const { url: videoUrl, ...size } = video
      const res = await saveVideoDesign({ name, category, description, price: Number(price || 0), videoUrl, coverImage: cover, ...size, active }, design?.id)
      if (!res.success) throw new Error(res.error)
      onSaved()
    })
  }

  const picker = (label: string, accept: string, onFile: (file: File) => void) => (
    <Button type="button" variant="outline" size="sm" asChild>
      <label className={busy ? 'pointer-events-none opacity-50' : 'cursor-pointer'}>
        <Upload className="mr-1.5 h-4 w-4" />{label}
        <input
          type="file" accept={accept} className="sr-only" disabled={!!busy}
          onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ''; if (file) onFile(file) }}
        />
      </label>
    </Button>
  )

  return (
    <>
      <Dialog open onOpenChange={(open) => !open && !busy && onClose()}>
        <DialogContent className="max-h-[96dvh] overflow-y-auto sm:max-w-5xl">
          <DialogHeader><DialogTitle>{design ? `Ubah ${design.name}` : 'Tambah undangan video'}</DialogTitle></DialogHeader>
          <form id="video-design" onSubmit={save} className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="video-name">Nama desain</Label>
                <Input id="video-name" required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} placeholder="Contoh: Video Adat Jawa 01" />
                {design && <p className="text-xs text-muted-foreground">Alamat halaman mengikuti nama. Bila nama diganti, tautan lama tidak berlaku lagi.</p>}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="video-category">Kategori</Label>
                  <Input id="video-category" required maxLength={60} list="video-category-list" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Pilih atau tulis baru" />
                  <datalist id="video-category-list">{[...new Set([...VIDEO_CATEGORIES, ...categories])].map((c) => <option key={c} value={c} />)}</datalist>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="video-price">Harga (Rp)</Label>
                  <Input id="video-price" inputMode="numeric" value={price && Number(price).toLocaleString('id-ID')} onChange={(e) => setPrice(e.target.value.replace(/\D/g, '').slice(0, 9))} placeholder="Contoh: 150.000" />
                </div>
              </div>
              <p className="text-xs text-muted-foreground">Bila harga kosong, katalog menulis &quot;Tanya harga&quot;.</p>
              <div className="space-y-2">
                <Label htmlFor="video-description">Keterangan (boleh kosong)</Label>
                <textarea
                  id="video-description" rows={5} maxLength={1000} value={description} onChange={(e) => setDescription(e.target.value)}
                  placeholder="Contoh: jumlah foto yang dipakai, lagu, dan lama pengerjaan"
                  className="w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                />
              </div>
              <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
                <Checkbox checked={active} onCheckedChange={(on) => setActive(Boolean(on))} />Tampilkan di katalog
              </label>
            </div>

            <div className="space-y-5">
              <div className="space-y-2">
                <p className="text-sm font-medium">Video</p>
                {video ? (
                  <video ref={player} key={local ?? video.url} src={local ?? video.url} poster={local ? undefined : cover} controls playsInline preload="metadata" className="max-h-[46dvh] w-full rounded-lg bg-black" />
                ) : (
                  <div className="grid h-44 place-items-center rounded-lg border border-dashed px-6 text-center text-sm text-muted-foreground">Belum ada video</div>
                )}
                <div className="flex flex-wrap items-center gap-2">
                  {picker(video ? 'Ganti video' : 'Unggah video', 'video/mp4,.mp4', pickVideo)}
                  {video && <span className="text-xs text-muted-foreground">{video.width} × {video.height}, durasi {clock(video.duration)}</span>}
                </div>
                <p className="text-xs text-muted-foreground">File MP4, maksimal {MAX_VIDEO_MB} MB.</p>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-medium">Gambar sampul</p>
                <div className="flex items-center gap-3">
                  <div className="h-24 w-20 shrink-0 overflow-hidden rounded-lg border bg-muted">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {cover && <img src={cover} alt="" className="h-full w-full object-contain" />}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {local && (
                      <Button type="button" variant="outline" size="sm" disabled={!!busy} onClick={() => run('Mengambil gambar…', async () => setCover(await uploadCover(await grabFrame(player.current!))))}>
                        <Camera className="mr-1.5 h-4 w-4" />Ambil dari video
                      </Button>
                    )}
                    {picker('Unggah gambar', 'image/jpeg,image/png,image/webp', (f) => run('Mengunggah…', async () => setCover(await uploadCover(f))))}
                    <Button type="button" variant="outline" size="sm" disabled={!!busy} onClick={() => setLibrary(true)}><Library className="mr-1.5 h-4 w-4" />Pilih dari Media</Button>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">Terisi otomatis dari video. {local && 'Untuk menggantinya, hentikan video di gambar yang bagus, lalu tekan "Ambil dari video".'}</p>
              </div>
            </div>
          </form>
          <DialogFooter className="items-center">
            {error && <p role="alert" className="mr-auto text-sm text-destructive">{error}</p>}
            <Button type="button" variant="outline" onClick={onClose} disabled={!!busy}>Batal</Button>
            <Button type="submit" form="video-design" disabled={!!busy}>
              {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{busy ?? 'Simpan desain'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <MediaLibraryModal isOpen={library} onClose={() => setLibrary(false)} onSelect={setCover} />
    </>
  )
}

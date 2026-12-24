'use client'
/** Mencoba filter: kamera atau foto dari galeri, diolah di perangkat pengunjung dan tidak pernah diunggah. */
import { useEffect, useRef, useState } from 'react'
import { Camera, Download, ImagePlus, Loader2, RefreshCw, RotateCcw, Share2 } from 'lucide-react'
import { longDate, type FilterSlug } from '@/lib/story-filters'
import { FrameCanvas, frameFonts, loadFrameFonts, SAMPLE_TEXT } from './FrameCanvas'
import { drawFrame, drawSampleMark, FRAME_H, FRAME_W, type FrameText } from './frames'
import { SampleScene } from './SampleScene'

type Facing = 'user' | 'environment'

const primary = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#F2CF2E] to-[#D49B16] px-6 font-semibold text-[#24170A] shadow-[inset_0_-2px_0_rgba(122,78,26,0.35)] transition hover:brightness-105 disabled:opacity-60'
const secondary = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#3A2508]/30 px-6 font-semibold text-[#3A2508] transition-colors hover:bg-[#FFF3CF]'
const field = 'mt-1.5 w-full rounded-xl border border-[#3A2508]/20 bg-white px-4 py-3 text-base text-[#22180A] outline-none focus:border-[#3A2508] focus:ring-2 focus:ring-[#3A2508]/15'

function cameraError(err: unknown): string {
  const name = err instanceof DOMException ? err.name : ''
  if (name === 'NotAllowedError') return 'Izin kamera ditolak. Izinkan kamera untuk situs ini di pengaturan browser, atau pilih foto dari galeri.'
  if (name === 'NotFoundError') return 'Kamera tidak ditemukan. Buka halaman ini di HP, atau pilih foto dari galeri.'
  if (name === 'NotReadableError') return 'Kamera sedang dipakai aplikasi lain. Tutup aplikasi itu, lalu coba lagi.'
  return 'Kamera tidak bisa dibuka. Buka halaman ini lewat Chrome atau Safari, atau pilih foto dari galeri.'
}

/** Potongan tengah foto berukuran 9:16, sama seperti yang terlihat di layar */
function cropToStory(source: CanvasImageSource, width: number, height: number, mirror: boolean): string {
  const canvas = document.createElement('canvas')
  canvas.width = FRAME_W
  canvas.height = FRAME_H
  const c = canvas.getContext('2d')
  if (!c || !width || !height) throw new Error('Foto tidak bisa dibaca.')
  if (mirror) {
    c.translate(FRAME_W, 0)
    c.scale(-1, 1)
  }
  const scale = Math.max(FRAME_W / width, FRAME_H / height)
  c.drawImage(source, (FRAME_W - width * scale) / 2, (FRAME_H - height * scale) / 2, width * scale, height * scale)
  return canvas.toDataURL('image/jpeg', 0.92)
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Foto tidak bisa dibuka. Pilih foto JPG atau PNG.'))
    img.src = src
  })
}

/** `order`: filter milik pemesan. Nama dan tanggalnya tetap, dan hasilnya tanpa tanda contoh. */
export function FilterStudio({ slug, name, order }: { slug: FilterSlug; name: string; order?: FrameText }) {
  const video = useRef<HTMLVideoElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const picker = useRef<HTMLInputElement>(null)
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [facing, setFacing] = useState<Facing>('user')
  const [shot, setShot] = useState<string | null>(null)
  const [starting, setStarting] = useState(false)
  const [error, setError] = useState('')
  const [names, setNames] = useState('')
  const [date, setDate] = useState('')

  const text = order ?? { names: names.trim() || SAMPLE_TEXT.names, date: longDate(date) || SAMPLE_TEXT.date }

  // Kamera dimatikan saat diganti atau halaman ditinggalkan
  useEffect(() => {
    if (!stream) return
    if (video.current) video.current.srcObject = stream
    return () => stream.getTracks().forEach((track) => track.stop())
  }, [stream])

  /** Di HP tombolnya ada di bawah layar contoh, jadi layarnya digulir kembali ke tampilan */
  const showStage = () => stage.current?.scrollIntoView({ block: 'start', behavior: 'instant' })

  async function openCamera(next: Facing) {
    setError('')
    setShot(null)
    setStarting(true)
    // Banyak HP tidak bisa membuka dua kamera sekaligus
    stream?.getTracks().forEach((track) => track.stop())
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('kamera tidak didukung')
      const opened = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: next, width: { ideal: 1920 }, height: { ideal: 1080 } } })
      setFacing(next)
      setStream(opened)
      showStage()
    } catch (err) {
      setStream(null)
      setError(cameraError(err))
    } finally {
      setStarting(false)
    }
  }

  function takePhoto() {
    const v = video.current
    if (!v) return
    try {
      setShot(cropToStory(v, v.videoWidth, v.videoHeight, facing === 'user'))
      setStream(null)
    } catch {
      setError('Kamera belum siap. Tunggu sebentar, lalu ambil foto lagi.')
    }
  }

  async function choosePhoto(file: File | undefined) {
    if (!file) return
    setError('')
    const url = URL.createObjectURL(file)
    try {
      const img = await loadImage(url)
      setShot(cropToStory(img, img.naturalWidth, img.naturalHeight, false))
      setStream(null)
      showStage()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Foto tidak bisa dibuka.')
    } finally {
      URL.revokeObjectURL(url)
      if (picker.current) picker.current.value = ''
    }
  }

  async function compose(photo: string): Promise<File> {
    const [img] = await Promise.all([loadImage(photo), loadFrameFonts()])
    const canvas = document.createElement('canvas')
    canvas.width = FRAME_W
    canvas.height = FRAME_H
    canvas.getContext('2d')?.drawImage(img, 0, 0)
    drawFrame(canvas, slug, text, frameFonts, false)
    if (!order) drawSampleMark(canvas, frameFonts)
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.92))
    if (!blob) throw new Error('kosong')
    return new File([blob], `filter-${slug}.jpg`, { type: 'image/jpeg' })
  }

  function download(file: File) {
    const url = URL.createObjectURL(file)
    const a = document.createElement('a')
    a.href = url
    a.download = file.name
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 10_000)
  }

  async function save(share: boolean) {
    if (!shot) return
    setError('')
    try {
      const file = await compose(shot)
      if (share && navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file] })
      else download(file)
    } catch (err) {
      // Pengunjung menutup menu berbagi: bukan kegagalan
      if (err instanceof DOMException && err.name === 'AbortError') return
      setError('Foto gagal disimpan. Coba lagi.')
    }
  }

  return (
    <div className="grid items-start gap-8 md:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] md:gap-12 lg:gap-16">
      <div ref={stage} className="mx-auto w-full max-w-[24rem] scroll-mt-20 rounded-[2.25rem] bg-[#24170A] p-2.5 shadow-[0_40px_70px_-40px_rgba(58,37,8,0.8)]">
        <div className="relative aspect-[9/16] overflow-hidden rounded-[1.75rem] bg-black">
          {shot
            // eslint-disable-next-line @next/next/no-img-element
            ? <img src={shot} alt="Foto Anda" className="absolute inset-0 h-full w-full object-cover" />
            : stream
              ? <video ref={video} autoPlay playsInline muted className={`absolute inset-0 h-full w-full object-cover ${facing === 'user' ? '-scale-x-100' : ''}`} />
              : <SampleScene solo={order?.solo} />}
          <FrameCanvas slug={slug} text={text} scale={0.75} />
          {/* Di HP tombol utama berada di bawah bingkai, di luar layar saat halaman baru dibuka */}
          {!stream && !shot && (
            <button type="button" onClick={() => openCamera(facing)} disabled={starting} className={`${primary} absolute left-1/2 top-[56%] -translate-x-1/2 whitespace-nowrap md:hidden`}>
              {starting ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <Camera className="h-5 w-5" aria-hidden="true" />}Buka kamera
            </button>
          )}
          {stream && !shot && (
            <button type="button" onClick={takePhoto} aria-label="Ambil foto" className="absolute bottom-5 left-1/2 h-[4.5rem] w-[4.5rem] -translate-x-1/2 rounded-full border-4 border-white bg-white/40 shadow-[0_4px_16px_rgba(0,0,0,0.45)] transition active:scale-95" />
          )}
        </div>
      </div>

      <div className="space-y-8">
        <section>
          <h2 className="text-xl font-bold text-[#3A2508]">{shot ? 'Simpan hasilnya' : stream ? 'Ambil fotonya' : order ? 'Foto dengan bingkai ini' : 'Coba dengan foto Anda'}</h2>
          <div className="mt-4 flex flex-wrap gap-3">
            {shot ? (
              <>
                <button type="button" onClick={() => save(true)} className={primary}><Share2 className="h-5 w-5" aria-hidden="true" />Bagikan</button>
                <button type="button" onClick={() => save(false)} className={secondary}><Download className="h-5 w-5" aria-hidden="true" />Unduh foto</button>
                <button type="button" onClick={() => openCamera(facing)} className={secondary}><RotateCcw className="h-5 w-5" aria-hidden="true" />Foto ulang</button>
              </>
            ) : stream ? (
              <>
                <button type="button" onClick={takePhoto} className={primary}><Camera className="h-5 w-5" aria-hidden="true" />Ambil foto</button>
                <button type="button" onClick={() => openCamera(facing === 'user' ? 'environment' : 'user')} disabled={starting} className={secondary}><RefreshCw className="h-5 w-5" aria-hidden="true" />Ganti kamera</button>
              </>
            ) : (
              <button type="button" onClick={() => openCamera(facing)} disabled={starting} className={primary}>
                {starting ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <Camera className="h-5 w-5" aria-hidden="true" />}Buka kamera
              </button>
            )}
            <button type="button" onClick={() => picker.current?.click()} className={secondary}><ImagePlus className="h-5 w-5" aria-hidden="true" />{shot ? 'Ganti foto' : 'Pilih foto'}</button>
            <input ref={picker} type="file" accept="image/*" hidden onChange={(e) => choosePhoto(e.target.files?.[0])} aria-label={`Pilih foto untuk filter ${name}`} />
          </div>
          {error && <p role="alert" className="mt-4 max-w-[60ch] rounded-xl bg-[#FBE4DE] px-4 py-3 text-[#7A2E1D]">{error}</p>}
          <p className="mt-4 max-w-[60ch] text-sm leading-relaxed text-[#6B5A40]">
            {order
              ? 'Setelah berfoto, tekan Bagikan dan pilih Instagram Story. Foto diolah di perangkat Anda dan tidak dikirim ke server kami.'
              : 'Foto diolah di perangkat Anda dan tidak dikirim ke server kami. Hasil dari halaman ini memakai tanda “Contoh”; filter pesanan tanpa tanda itu.'}
          </p>
        </section>

        {!order && <section>
          <h2 className="text-xl font-bold text-[#3A2508]">Tulis nama kalian</h2>
          <div className="mt-4 grid max-w-xl gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium text-[#3A2508]">Nama pasangan
              <input value={names} onChange={(e) => setNames(e.target.value)} maxLength={40} placeholder={SAMPLE_TEXT.names} className={field} />
            </label>
            <label className="text-sm font-medium text-[#3A2508]">Tanggal acara
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={field} />
            </label>
          </div>
        </section>}
      </div>
    </div>
  )
}

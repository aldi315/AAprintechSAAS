'use client'
/**
 * Kamera pemindai QR. Kamera tetap menyala setelah satu QR terbaca supaya antrean tamu cepat.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { Camera, Loader2 } from 'lucide-react'

/** Sisi gambar yang diperiksa; cukup tajam untuk QR kecil dan tetap ringan di HP lama */
const FRAME = 480
const EVERY_MS = 120
/** QR yang sama baru dibaca ulang setelah hilang dari kamera selama ini */
const SAME_QR_MS = 2500

function cameraError(err: unknown): string {
  const name = err instanceof DOMException ? err.name : ''
  if (name === 'NotAllowedError') return 'Izin kamera ditolak. Izinkan kamera untuk situs ini di pengaturan browser, lalu coba lagi.'
  if (name === 'NotFoundError') return 'Kamera tidak ditemukan. Pakai HP, atau cari nama tamu.'
  if (name === 'NotReadableError') return 'Kamera sedang dipakai aplikasi lain. Tutup aplikasi itu, lalu coba lagi.'
  return 'Kamera tidak bisa dibuka. Buka halaman ini lewat Chrome atau Safari, bukan dari dalam aplikasi lain.'
}

/** `onScan` mengembalikan false bila tamu sebelumnya masih diproses; QR-nya dibaca lagi sampai diterima. */
export function QrScanner({ onScan, onStart }: { onScan: (text: string) => boolean; onStart?: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const onScanRef = useRef(onScan)
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [starting, setStarting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => { onScanRef.current = onScan }, [onScan])

  const start = useCallback(async () => {
    onStart?.()
    setError('')
    setStarting(true)
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('kamera tidak didukung')
      setStream(await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
      }))
    } catch (err) {
      setError(cameraError(err))
    } finally {
      setStarting(false)
    }
  }, [onStart])

  useEffect(() => {
    const video = videoRef.current
    if (!stream || !video) return
    let timer: ReturnType<typeof setTimeout>
    let stopped = false
    let last = ''
    let lastSeen = 0

    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = FRAME
    const ctx = canvas.getContext('2d', { willReadFrequently: true })

    const run = async () => {
      const { default: jsQR } = await import('jsqr')
      const tick = () => {
        if (stopped) return
        const side = Math.min(video.videoWidth, video.videoHeight)
        if (ctx && side > 0) {
          ctx.drawImage(video, (video.videoWidth - side) / 2, (video.videoHeight - side) / 2, side, side, 0, 0, FRAME, FRAME)
          const found = jsQR(ctx.getImageData(0, 0, FRAME, FRAME).data, FRAME, FRAME, { inversionAttempts: 'dontInvert' })
          const now = Date.now()
          if (found?.data) {
            const again = found.data === last && now - lastSeen < SAME_QR_MS
            if (again || onScanRef.current(found.data)) {
              last = found.data
              lastSeen = now
            }
          }
        }
        timer = setTimeout(tick, EVERY_MS)
      }
      tick()
    }

    video.srcObject = stream
    video.play().catch(() => {})
    run().catch(() => {
      if (stopped) return
      setError('Pemindai gagal dimuat. Periksa koneksi internet, lalu coba lagi.')
      setStream(null)
    })
    // HP bisa mematikan kamera saat layar terkunci atau aplikasi lain dibuka
    const [track] = stream.getVideoTracks()
    const onEnded = () => setStream(null)
    track?.addEventListener('ended', onEnded)

    return () => {
      stopped = true
      clearTimeout(timer)
      track?.removeEventListener('ended', onEnded)
      stream.getTracks().forEach((t) => t.stop())
    }
  }, [stream])

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[min(100%,60vh)] overflow-hidden rounded-2xl bg-[#24170A] lg:max-w-none">
      <video ref={videoRef} playsInline muted className={`h-full w-full object-cover ${stream ? '' : 'invisible'}`} />
      {stream ? (
        <div aria-hidden="true" className="pointer-events-none absolute inset-[14%] rounded-2xl border-4 border-white/80" />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center text-white">
          {error && <p role="alert" className="max-w-xs text-sm leading-relaxed">{error}</p>}
          <button
            type="button"
            onClick={start}
            disabled={starting}
            className="inline-flex items-center gap-2 rounded-full bg-[#E2B21C] px-6 py-3 font-semibold text-[#24170A] disabled:opacity-60"
          >
            {starting ? <Loader2 className="size-5 animate-spin" /> : <Camera className="size-5" />} {error ? 'Coba lagi' : 'Nyalakan kamera'}
          </button>
        </div>
      )}
    </div>
  )
}

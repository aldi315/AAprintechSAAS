'use client'
/**
 * QR tamu: tombol yang membuka QR besar untuk ditunjukkan ke resepsionis.
 * Dipakai di undangan (tamu) dan di daftar tamu (pemilik, bisa diunduh untuk undangan cetak).
 */
import { useRef, type ReactNode } from 'react'
import { Download, X } from 'lucide-react'
import { encode } from 'uqr'

// Tepi putih 4 kotak adalah syarat QR agar mudah terbaca
const matrix = (code: string) => encode(code, { ecc: 'M', border: 4 })

function pathOf({ data }: ReturnType<typeof matrix>): string {
  return data.map((row, y) => row.map((on, x) => (on ? `M${x} ${y}h1v1h-1z` : '')).join('')).join('')
}

function download(name: string, code: string) {
  const { data, size } = matrix(code)
  const cell = Math.ceil(900 / size)
  const side = cell * size
  const canvas = document.createElement('canvas')
  canvas.width = side
  canvas.height = side + 110
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.fillStyle = '#000'
  data.forEach((row, y) => row.forEach((on, x) => { if (on) ctx.fillRect(x * cell, y * cell, cell, cell) }))
  ctx.font = '600 44px sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(name, side / 2, side + 40, side - 60)
  const link = document.createElement('a')
  link.href = canvas.toDataURL('image/png')
  link.download = `QR ${name.replace(/[^\p{L}\p{N} .-]/gu, '').trim() || 'tamu'}.png`
  link.click()
}

export function GuestQr({ name, code, className, children, canDownload }: {
  name: string
  code: string
  className: string
  children: ReactNode
  canDownload?: boolean
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const qr = matrix(code)
  return (
    <>
      <button type="button" onClick={() => dialogRef.current?.showModal()} className={className}>{children}</button>
      <dialog
        ref={dialogRef}
        aria-label={`QR ${name}`}
        // Klik di luar kartu menutup
        onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close() }}
        className="m-auto w-[min(92vw,24rem)] rounded-3xl bg-white p-0 text-[#22180A] shadow-2xl backdrop:bg-black/70"
      >
        <div className="p-6 text-center font-sans">
          <div className="flex justify-end">
            <button type="button" onClick={() => dialogRef.current?.close()} className="-mr-2 -mt-2 inline-flex h-10 items-center gap-1 px-2 text-sm font-semibold text-[#5A4A33]"><X className="size-4" /> Tutup</button>
          </div>
          <svg viewBox={`0 0 ${qr.size} ${qr.size}`} shapeRendering="crispEdges" role="img" aria-label={`Kode QR ${name}`} className="mx-auto w-full max-w-72 bg-white">
            <path d={pathOf(qr)} fill="#000" />
          </svg>
          <p className="mt-1 break-words text-xl font-bold">{name}</p>
          {canDownload ? (
            <button type="button" onClick={() => download(name, code)} className="mt-4 inline-flex h-11 items-center gap-2 rounded-full bg-[#24170A] px-5 text-sm font-semibold text-white">
              <Download className="size-4" /> Unduh gambar QR
            </button>
          ) : (
            <p className="mt-2 text-sm leading-relaxed text-[#5A4A33]">Tunjukkan QR ini kepada penerima tamu saat Anda tiba. Screenshot sekarang agar tetap bisa dibuka tanpa internet.</p>
          )}
        </div>
      </dialog>
    </>
  )
}

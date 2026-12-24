'use client'
/** Tombol Filter Selfie: kameranya terbuka di atas undangan, jadi tamu tidak kehilangan halaman dan musiknya. */
import { useRef, useState, type ReactNode } from 'react'
import dynamic from 'next/dynamic'
import { Loader2, X } from 'lucide-react'
import type { FilterSlug } from '@/lib/story-filters'
import type { FrameText } from '@/presentation/components/filter/frames'

// Baru dimuat saat tombolnya ditekan, supaya undangan tetap ringan
const FilterStudio = dynamic(() => import('@/presentation/components/filter/FilterStudio').then((m) => m.FilterStudio), {
  ssr: false,
  loading: () => <p className="flex min-h-64 items-center justify-center gap-2 text-[#6B5A40]"><Loader2 className="size-5 animate-spin" aria-hidden="true" />Memuat filter…</p>,
})

export function SelfieButton({ design, text, className, children }: { design: FilterSlug; text: FrameText; className: string; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" onClick={() => { setOpen(true); dialog.current?.showModal() }} className={className}>{children}</button>
      <dialog
        ref={dialog}
        aria-label="Filter Selfie"
        // Isinya dilepas saat ditutup, sehingga kamera ikut mati
        onClose={() => setOpen(false)}
        onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close() }}
        className="m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-[#FFFBEE] p-0 font-sans text-[#22180A] backdrop:bg-black/70 md:m-auto md:h-auto md:max-h-[94dvh] md:w-[min(94vw,56rem)] md:rounded-3xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#3A2508]/10 bg-[#FFFBEE] px-4 py-2 sm:px-6">
          <h2 className="text-lg font-bold text-[#3A2508]">Filter Selfie</h2>
          <button type="button" onClick={() => dialog.current?.close()} className="-mr-2 inline-flex h-11 items-center gap-1 px-2 text-sm font-semibold text-[#5A4A33]"><X className="size-4" aria-hidden="true" /> Tutup</button>
        </div>
        <div className="px-4 py-6 sm:px-6">
          {open && <FilterStudio slug={design} name={text.names} order={text} />}
        </div>
      </dialog>
    </>
  )
}

'use client'
/** Laci tombol di tepi kiri: tertutup hanya terlihat label tipis, supaya isi undangan tidak terhalang. */
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ChevronLeft } from 'lucide-react'

export function EdgeTray({ label, children }: { label: string; children: ReactNode }) {
  const tray = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const close = (e: Event) => {
      // Jendela QR dan kamera berada di dalam laci, jadi laci menunggu sampai jendelanya ditutup
      if (tray.current?.querySelector('dialog[open]')) return
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !tray.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])

  return (
    <div
      ref={tray}
      className={`fixed bottom-32 left-0 z-40 flex font-sans text-white transition-transform duration-300 motion-reduce:transition-none print:hidden ${open ? '' : '-translate-x-[calc(100%-1.5rem)]'}`}
    >
      <div id="edge-tray" className={`flex flex-col justify-center gap-2 border-y border-white/40 bg-[#24170A] p-2 transition-[visibility] duration-300 ${open ? 'visible' : 'invisible'}`}>{children}</div>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="edge-tray"
        aria-label={open ? 'Tutup' : label}
        // Labelnya tipis, tetapi bidang sentuhnya dilebarkan ke kanan
        className="relative flex min-h-24 w-6 shrink-0 items-center justify-center rounded-r-xl border border-l-0 border-white/40 bg-[#24170A] shadow-[3px_2px_10px_rgba(0,0,0,0.25)] after:absolute after:inset-y-0 after:-right-3 after:left-0"
      >
        {open
          ? <ChevronLeft className="size-4" aria-hidden="true" />
          : <span className="rotate-180 whitespace-nowrap py-2 text-xs font-semibold leading-none [writing-mode:vertical-rl]">{label}</span>}
      </button>
    </div>
  )
}

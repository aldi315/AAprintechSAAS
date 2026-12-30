'use client'
/** Pratinjau undangan dalam ukuran HP, tablet, atau laptop; isinya mengikuti editor secara langsung. */
import { useEffect, useRef, useState } from 'react'
import { Laptop, Smartphone, Tablet } from 'lucide-react'
import { EDITOR_READY, EDITOR_TEXTS, type EditorState, type EditorTexts } from '@/lib/editor-preview'

const DEVICES = [
  { key: 'mobile', label: 'HP', icon: Smartphone, width: 375, height: 760 },
  { key: 'tablet', label: 'Tablet', icon: Tablet, width: 768, height: 1024 },
  { key: 'laptop', label: 'Laptop', icon: Laptop, width: 1366, height: 768 },
] as const

interface Props {
  /** Alamat halaman yang memakai LiveInvitation */
  src: string
  state: EditorState
  /** Teks di bagian yang sedang diedit */
  onTexts?: (message: EditorTexts) => void
  /** Tinggi layar yang dipakai bagian lain halaman */
  reserved?: number
}

export function LivePreview({ src, state, onTexts, reserved = 300 }: Props) {
  const [deviceKey, setDeviceKey] = useState<(typeof DEVICES)[number]['key']>('mobile')
  const device = DEVICES.find((d) => d.key === deviceKey)!
  const boxRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLIFrameElement>(null)
  const latest = useRef(state)
  const [box, setBox] = useState({ width: 0, height: 0 })

  // Iframe memakai ukuran layar sebenarnya lalu diperkecil, supaya tampilannya sama dengan aslinya
  useEffect(() => {
    const el = boxRef.current
    if (!el) return
    const measure = () => setBox({ width: el.clientWidth, height: Math.max(440, window.innerHeight - reserved) })
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    window.addEventListener('resize', measure)
    return () => { observer.disconnect(); window.removeEventListener('resize', measure) }
  }, [reserved])

  useEffect(() => {
    latest.current = state
    const timer = setTimeout(() => frameRef.current?.contentWindow?.postMessage(state, window.location.origin), 80)
    return () => clearTimeout(timer)
  }, [state])

  // Iframe baru selesai dimuat: kirim isi terakhir
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== frameRef.current?.contentWindow) return
      if (e.data?.type === EDITOR_READY) frameRef.current?.contentWindow?.postMessage(latest.current, window.location.origin)
      if (e.data?.type === EDITOR_TEXTS) onTexts?.(e.data as EditorTexts)
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [onTexts])

  const scale = box.width ? Math.min(1, box.width / device.width, box.height / device.height) : 0

  return (
    <div className="rounded-2xl bg-slate-200 p-3 sm:p-4 lg:sticky lg:top-20">
      <div className="mb-3 flex justify-center">
        <div className="flex rounded-lg bg-white/70 p-1" role="group" aria-label="Ukuran pratinjau">
          {DEVICES.map((d) => (
            <button
              key={d.key}
              type="button"
              onClick={() => setDeviceKey(d.key)}
              aria-pressed={d.key === deviceKey}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                d.key === deviceKey ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <d.icon className="h-4 w-4" /> {d.label}
            </button>
          ))}
        </div>
      </div>
      <div ref={boxRef} className="flex justify-center">
        <div
          className="overflow-hidden rounded-2xl bg-white shadow-2xl ring-4 ring-slate-800"
          style={{ width: device.width * scale, height: device.height * scale }}
        >
          <iframe
            ref={frameRef}
            src={src}
            title="Pratinjau undangan"
            className="origin-top-left border-0"
            style={{ width: device.width, height: device.height, transform: `scale(${scale})` }}
          />
        </div>
      </div>
    </div>
  )
}

'use client'
/**
 * Pratinjau langsung Homepage Katalog di halaman Pengaturan.
 * Memakai komponen desain yang sama dengan halaman publik, diperkecil agar muat di kolom kanan.
 */
import { useEffect, useRef, useState } from 'react'
import { Monitor, Smartphone } from 'lucide-react'
import type { StoreLayout } from '@/lib/reseller-store'
import { StoreCatalog } from '@/app/[store]/StoreCatalog'
import type { StoreTemplate } from '@/app/[store]/layouts/shared'

const WIDTH = { desktop: 1100, mobile: 390 } as const

export function StorePreview(props: {
  businessName: string
  tagline: string
  logoUrl: string
  color: string
  layout: StoreLayout
  templates: StoreTemplate[]
  orderPath: string
  fontClassName: string
}) {
  const { fontClassName, ...catalog } = props
  const [device, setDevice] = useState<keyof typeof WIDTH>('desktop')
  const boxRef = useRef<HTMLDivElement>(null)
  const [boxWidth, setBoxWidth] = useState(0)

  useEffect(() => {
    const el = boxRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setBoxWidth(entry.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const width = WIDTH[device]
  const zoom = boxWidth ? Math.min(1, boxWidth / width) : 0.4

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-2.5">
        <p className="text-sm font-semibold text-foreground">Pratinjau</p>
        <div className="flex rounded-lg bg-muted p-0.5" role="group" aria-label="Ukuran pratinjau">
          {([['desktop', Monitor, 'Desktop'], ['mobile', Smartphone, 'HP']] as const).map(([key, Icon, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setDevice(key)}
              aria-pressed={device === key}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                device === key ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon className="h-3.5 w-3.5" /> {label}
            </button>
          ))}
        </div>
      </div>
      <div ref={boxRef} className="h-[70vh] min-h-[420px] overflow-y-auto overflow-x-hidden bg-muted/40">
        <div className="mx-auto" style={{ width: width * zoom }}>
          {/* pointer-events-none: tautan di pratinjau tidak bisa diklik, tetapi area tetap bisa digulir */}
          <div className={`pointer-events-none select-none ${fontClassName}`} style={{ width, zoom }} aria-hidden>
            <StoreCatalog {...catalog} />
          </div>
        </div>
      </div>
      <p className="border-t border-border px-4 py-2 text-xs text-muted-foreground">
        Perubahan tampil di sini langsung. Klik Simpan agar berlaku di Homepage Katalog.
      </p>
    </div>
  )
}

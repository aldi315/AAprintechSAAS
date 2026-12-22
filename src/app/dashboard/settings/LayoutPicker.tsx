'use client'
/** Pilihan desain Homepage Katalog — gambar mini tiap desain memakai warna reseller */
import { Check, ExternalLink } from 'lucide-react'
import { STORE_LAYOUTS, type StoreLayout } from '@/lib/reseller-store'

function Thumb({ layout, color }: { layout: StoreLayout; color: string }) {
  const tile = (bg: string, key: number) => <span key={key} className="aspect-square rounded-[2px]" style={{ background: bg }} />
  const soft = `color-mix(in srgb, ${color} 30%, white)`

  if (layout === 'elegan') {
    return (
      <span className="flex h-full flex-col items-center gap-1 bg-[#100E0C] p-2">
        <span className="mt-1 h-2.5 w-2.5 rounded-full" style={{ background: color }} />
        <span className="h-1.5 w-12 rounded-full bg-[#EFE7DA]/80" />
        <span className="h-px w-8" style={{ background: color }} />
        <span className="mt-auto grid w-full grid-cols-3 gap-1.5">
          {[0, 1, 2].map((i) => (
            <span key={i} className="aspect-square border p-0.5" style={{ borderColor: `color-mix(in srgb, ${color} 50%, transparent)` }}>
              <span className="block h-full bg-[#EFE7DA]/25" />
            </span>
          ))}
        </span>
      </span>
    )
  }
  if (layout === 'modern') {
    return (
      <span className="flex h-full flex-col bg-[#F4F3EF]">
        <span className="flex h-[48%] items-center justify-between gap-1 px-2" style={{ background: color }}>
          <span className="space-y-1">
            <span className="block h-1.5 w-10 rounded-full bg-white/90" />
            <span className="block h-1 w-7 rounded-full bg-white/60" />
          </span>
          <span className="h-6 w-6 rotate-6 rounded-[3px] border-2 border-white bg-white/40" />
        </span>
        <span className="flex flex-1 gap-1.5 p-1.5">
          <span className="w-3 space-y-1">
            <span className="block h-1 rounded-full" style={{ background: color }} />
            <span className="block h-1 rounded-full bg-slate-300" />
            <span className="block h-1 rounded-full bg-slate-300" />
          </span>
          <span className="grid flex-1 grid-cols-2 gap-1">{[0, 1].map((i) => tile('#ffffff', i))}</span>
        </span>
      </span>
    )
  }
  if (layout === 'minimalis') {
    return (
      <span className="flex h-full flex-col gap-1.5 bg-white p-2">
        <span className="space-y-1 pt-1">
          <span className="block h-2 w-14 rounded-full bg-neutral-800" />
          <span className="block h-2 w-9 rounded-full" style={{ background: color }} />
        </span>
        <span className="h-px w-full bg-neutral-200" />
        <span className="mt-auto grid grid-cols-3 gap-1.5">{[0, 1, 2].map((i) => tile('#e5e5e5', i))}</span>
      </span>
    )
  }
  // klasik
  return (
    <span className="flex h-full flex-col gap-1.5 p-2" style={{ background: `linear-gradient(180deg, ${soft} 0%, #fff 55%)` }}>
      <span className="space-y-1 pt-1">
        <span className="block h-1 w-8 rounded-full" style={{ background: color }} />
        <span className="block h-2 w-14 rounded-full bg-slate-800" />
      </span>
      <span className="flex gap-1">
        <span className="h-1.5 w-4 rounded-full" style={{ background: color }} />
        <span className="h-1.5 w-4 rounded-full bg-slate-200" />
        <span className="h-1.5 w-4 rounded-full bg-slate-200" />
      </span>
      <span className="mt-auto grid grid-cols-4 gap-1">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="overflow-hidden rounded-[3px] border border-slate-200 bg-white">
            <span className="block aspect-square" style={{ background: soft }} />
            <span className="block h-1" style={{ background: color }} />
          </span>
        ))}
      </span>
    </span>
  )
}

export function LayoutPicker({
  value,
  onChange,
  color,
  slug,
}: {
  value: StoreLayout
  onChange: (v: StoreLayout) => void
  color: string
  slug: string
}) {
  return (
    <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Desain Homepage Katalog">
      {STORE_LAYOUTS.map((l) => {
        const active = value === l.key
        return (
          <div key={l.key} className={`overflow-hidden rounded-xl border-2 transition ${active ? 'border-primary' : 'border-border hover:border-primary/40'}`}>
            <button type="button" role="radio" aria-checked={active} onClick={() => onChange(l.key)} className="block w-full text-left">
              <span className="relative block aspect-[4/3] overflow-hidden border-b border-border">
                <Thumb layout={l.key} color={color} />
                {active && (
                  <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground shadow">
                    <Check className="h-3 w-3" />
                  </span>
                )}
              </span>
              <span className="block px-2.5 pt-2">
                <span className="block text-sm font-semibold text-foreground">{l.label}</span>
                <span className="block text-xs leading-snug text-muted-foreground">{l.description}</span>
              </span>
            </button>
            <a
              href={`/${slug}?desain=${l.key}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2.5 pb-2.5 pt-1.5 text-xs font-medium text-primary hover:underline"
            >
              Lihat <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        )
      })}
    </div>
  )
}

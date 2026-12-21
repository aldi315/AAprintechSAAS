'use client'
/**
 * SlugField — slug URL terisi otomatis dari nama mempelai, dicek ke database,
 * dan menampilkan rekomendasi slug yang belum dipakai.
 */
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Check, Loader2, X } from 'lucide-react'
import { checkSlugAction } from '../_actions/wedding.actions'
import { slugify } from '@/lib/wedding-meta'

const noopSubscribe = () => () => {}

export function SlugField({ groomName, brideName, value, onChange, excludeId }: {
  groomName: string
  brideName: string
  value: string
  onChange: (slug: string, byUser: boolean) => void
  excludeId?: string
}) {
  const [status, setStatus] = useState<{ checking: boolean; available: boolean | null; suggestions: string[] }>({
    checking: false, available: null, suggestions: [],
  })
  const seq = useRef(0)

  // Cek ketersediaan + rekomendasi (debounce) setiap nama / slug berubah
  useEffect(() => {
    const id = ++seq.current
    const t = setTimeout(async () => {
      if (!groomName.trim() && !brideName.trim() && !value) return
      setStatus((s) => ({ ...s, checking: true }))
      try {
        const r = await checkSlugAction({ groomName, brideName, slug: value, excludeId })
        if (id === seq.current) setStatus({ checking: false, available: r.available, suggestions: r.suggestions })
      } catch {
        if (id === seq.current) setStatus((s) => ({ ...s, checking: false }))
      }
    }, 400)
    return () => clearTimeout(t)
  }, [groomName, brideName, value, excludeId])

  // Host dibaca di client saja (server merender '' → tanpa hydration mismatch)
  const origin = useSyncExternalStore(noopSubscribe, () => window.location.host, () => '')

  return (
    <div className="space-y-1.5">
      <label htmlFor="slug" className="block text-sm font-medium text-slate-700">Slug URL</label>
      <div className="relative">
        <input
          id="slug"
          name="slug"
          value={value}
          onChange={(e) => onChange(slugify(e.target.value.replace(/\s/g, '-')) + (e.target.value.endsWith('-') ? '-' : ''), true)}
          placeholder="andi-sinta"
          autoComplete="off"
          className={`w-full pl-3 pr-9 py-2 rounded-lg border bg-white text-slate-800 placeholder:text-slate-400 text-sm outline-none transition-colors ${
            status.available === false
              ? 'border-red-400 focus:border-red-500 focus:ring-1 focus:ring-red-200'
              : 'border-slate-300 focus:border-[#C8A882] focus:ring-1 focus:ring-[#C8A882]/20'
          }`}
        />
        <span className="absolute right-3 top-1/2 -translate-y-1/2">
          {status.checking ? <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
            : status.available === true ? <Check className="w-4 h-4 text-emerald-500" />
            : status.available === false ? <X className="w-4 h-4 text-red-500" /> : null}
        </span>
      </div>
      <p className={`text-xs ${status.available === false ? 'text-red-500' : 'text-slate-400'}`}>
        {status.available === false
          ? 'Slug sudah dipakai — pilih rekomendasi di bawah.'
          : <>URL undangan: {origin || 'domain'}/invitation/<span className="font-mono">{value || 'slug'}</span>{status.available === true && <span className="text-emerald-600"> · tersedia</span>}</>}
      </p>
      {status.suggestions.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <span className="text-xs text-slate-500">Rekomendasi:</span>
          {status.suggestions.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onChange(s, true)}
              className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-mono text-xs text-slate-700 hover:border-primary hover:text-primary"
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

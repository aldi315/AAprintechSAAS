'use client'
/** Teks bagian ini yang tidak punya isian, mis. tulisan bawaan template. */
import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { FieldStyleButton, FieldStylePanel, useSectionTexts } from './FieldStyle'

export function OtherTexts() {
  const [open, setOpen] = useState(false)
  const { scope, texts } = useSectionTexts()
  const others = texts.filter((t) => !t.fields.some((field) => scope?.hasButton(field)))
  if (!others.length) return null

  return (
    <div className="rounded-lg border border-slate-200 bg-white text-slate-800">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex w-full items-center gap-2 px-3 py-2.5 text-left"
      >
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold">Teks lainnya</span>
          <span className="block text-xs text-slate-500">Teks undangan yang tidak punya isian</span>
        </span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <ul className="divide-y divide-slate-200 border-t border-slate-200">
          {others.map(({ path, info }) => (
            <li key={path} className="space-y-2 px-3 py-2">
              <div className="flex items-center gap-2">
                <span className="min-w-0 flex-1 truncate text-sm" title={info.text}>{info.text}</span>
                <FieldStyleButton field={path} label={info.text} />
              </div>
              <FieldStylePanel field={path} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

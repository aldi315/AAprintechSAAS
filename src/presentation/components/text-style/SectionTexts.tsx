'use client'
/** Semua teks di satu bagian undangan; klik satu teks untuk mengatur gayanya. */
import { useState } from 'react'
import { ChevronDown, Type } from 'lucide-react'
import type { TextRef } from '@/lib/editor-preview'
import { textStylesOf, type TextStyle } from '@/lib/text-styles'
import { TextStylePanel } from './TextStylePanel'
import type { useTextStyle } from './useTextStyle'

interface Props {
  section: { id: string; props: Record<string, unknown> }
  text: ReturnType<typeof useTextStyle>
  onChange: (ref: TextRef, style: TextStyle) => void
}

export function SectionTexts({ section, text, onChange }: Props) {
  const [open, setOpen] = useState(false)
  const styles = textStylesOf(section.props)
  const texts = text.report?.sectionId === section.id ? text.report.texts : []

  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-white text-slate-800">
      <button
        type="button"
        onClick={() => { setOpen(!open); text.clear() }}
        aria-expanded={open}
        className="flex w-full items-center gap-2 px-3 py-2.5 text-left hover:bg-slate-50"
      >
        <Type className="h-4 w-4 shrink-0 text-indigo-600" />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold">Gaya teks</span>
          <span className="block text-xs text-slate-500">Font, warna, dan ukuran tiap teks</span>
        </span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && texts.length === 0 && (
        <p className="border-t border-slate-200 px-3 py-2.5 text-xs text-slate-500">
          Belum ada teks yang tampil di pratinjau untuk bagian ini.
        </p>
      )}
      {open && texts.length > 0 && (
        <ul className="divide-y divide-slate-200 border-t border-slate-200">
          {texts.map(({ path, info }) => {
            const active = text.selected?.sectionId === section.id && text.selected.path === path
            const ref = { sectionId: section.id, path }
            return (
              <li key={path}>
                <button
                  type="button"
                  onClick={() => text.select(active ? null : ref)}
                  aria-expanded={active}
                  className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm ${active ? 'bg-indigo-50 font-medium text-indigo-700' : 'hover:bg-slate-50'}`}
                >
                  <span className="h-4 w-4 shrink-0 rounded-full border border-slate-300" style={{ backgroundColor: info.color }} />
                  <span className="min-w-0 flex-1 truncate" title={info.text}>{info.text}</span>
                  {styles[path] && <span className="shrink-0 text-xs font-normal text-indigo-600">Diubah</span>}
                  <ChevronDown className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${active ? 'rotate-180' : ''}`} />
                </button>
                {active && <TextStylePanel info={info} style={styles[path] ?? {}} onChange={(style) => onChange(ref, style)} />}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

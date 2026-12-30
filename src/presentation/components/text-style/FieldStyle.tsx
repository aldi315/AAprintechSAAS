'use client'
/** Tombol gaya teks di label isian, dan panelnya di bawah label itu. */
import { createContext, useContext, type ReactNode } from 'react'
import { Type } from 'lucide-react'
import { textStylesOf, type TextStyle } from '@/lib/text-styles'
import { TextStylePanel } from './TextStylePanel'
import { textsOf, type useTextStyle } from './useTextStyle'

export interface TextScope {
  text: ReturnType<typeof useTextStyle>
  onChange: (sectionId: string, paths: string[], change: TextStyle | null) => void
  /** Isian yang punya tombol sendiri di editor ini; teks lainnya masuk daftar "Teks lainnya" */
  hasButton: (field: string) => boolean
}

interface Section { id: string; props: Record<string, unknown> }

const Scope = createContext<(TextScope & { section: Section }) | null>(null)

export function TextStyleScope({ section, scope, children }: { section: Section; scope: TextScope; children: ReactNode }) {
  return <Scope.Provider value={{ ...scope, section }}>{children}</Scope.Provider>
}

export function useSectionTexts() {
  const scope = useContext(Scope)
  const report = scope?.text.report
  return { scope, texts: scope && report?.sectionId === scope.section.id ? report.texts : [] }
}

/** @param id nama isian atau letak teks */
function useStyled(id: string) {
  const { scope, texts } = useSectionTexts()
  const found = textsOf(texts, id)
  if (!scope || !found.length) return null
  const { section, text, onChange } = scope
  const styles = textStylesOf(section.props)
  return {
    info: found[0].info,
    style: styles[found[0].path] ?? {},
    changed: found.some((t) => styles[t.path]),
    open: text.selected?.sectionId === section.id && text.selected.id === id,
    toggle: () => text.toggle(section.id, id),
    change: (change: TextStyle | null) => onChange(section.id, found.map((t) => t.path), change),
  }
}

/** Tidak muncul bila isiannya tidak tampil sebagai teks di undangan */
export function FieldStyleButton({ field, label }: { field: string; label: string }) {
  const styled = useStyled(field)
  if (!styled) return null
  const { open, changed, info } = styled
  return (
    <button
      type="button"
      onClick={styled.toggle}
      aria-expanded={open}
      aria-label={`Ganti font, warna, dan ukuran ${label}`}
      title="Ganti font, warna, ukuran"
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-medium transition-colors ${
        open ? 'border-indigo-600 bg-indigo-600 text-white'
          : changed ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
          : 'border-slate-300 bg-white text-slate-600 hover:border-indigo-400 hover:text-indigo-700'
      }`}
    >
      <Type className="h-3.5 w-3.5" />
      Gaya
      <span className="h-3 w-3 rounded-full border border-slate-300" style={{ backgroundColor: info.color }} />
    </button>
  )
}

export function FieldStylePanel({ field }: { field: string }) {
  const styled = useStyled(field)
  return styled?.open ? <TextStylePanel info={styled.info} style={styled.style} onChange={styled.change} /> : null
}

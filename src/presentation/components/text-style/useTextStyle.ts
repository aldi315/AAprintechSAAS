'use client'
/** Teks bagian yang sedang dibuka dan yang sedang diatur gayanya; dipakai editor undangan, template, dan pelanggan. */
import { useCallback, useMemo, useState } from 'react'
import type { EditorState, EditorTexts } from '@/lib/editor-preview'

/** Pilihan berupa nama isian, atau letak teks yang tidak punya isian (selalu mengandung ":") */
export const textsOf = (texts: EditorTexts['texts'], id: string) =>
  texts.filter((t) => (id.includes(':') ? t.path === id : t.fields.includes(id)))

export function useTextStyle() {
  const [report, setReport] = useState<EditorTexts | null>(null)
  const [selected, setSelected] = useState<{ sectionId: string; id: string } | null>(null)

  const clear = useCallback(() => setSelected(null), [])

  const sectionId = selected?.sectionId
  // Berupa string, supaya kabar terbaru dengan letak yang sama tidak dikirim balik ke pratinjau
  const paths = selected && report?.sectionId === sectionId ? textsOf(report!.texts, selected.id).map((t) => t.path).join('|') : ''
  const preview = useMemo<Pick<EditorState, 'selected'>>(
    () => ({ selected: sectionId && paths ? { sectionId, paths: paths.split('|') } : null }),
    [sectionId, paths],
  )

  return {
    report,
    selected,
    toggle: (sectionId: string, id: string) =>
      setSelected((s) => (s?.sectionId === sectionId && s.id === id ? null : { sectionId, id })),
    clear,
    /** Dipasang di LivePreview */
    onTexts: setReport,
    /** Digabung ke EditorState */
    preview,
  }
}

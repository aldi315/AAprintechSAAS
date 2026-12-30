'use client'
/** Daftar teks bagian yang sedang dibuka dan teks yang sedang diatur; dipakai editor undangan, template, dan pelanggan. */
import { useCallback, useMemo, useState } from 'react'
import type { EditorState, EditorTexts, TextRef } from '@/lib/editor-preview'

export function useTextStyle() {
  const [report, setReport] = useState<EditorTexts | null>(null)
  const [selected, setSelected] = useState<TextRef | null>(null)

  const clear = useCallback(() => setSelected(null), [])
  const preview = useMemo<Pick<EditorState, 'selected'>>(() => ({ selected }), [selected])

  return {
    report,
    selected,
    select: setSelected,
    clear,
    /** Dipasang di LivePreview */
    onTexts: setReport,
    /** Digabung ke EditorState */
    preview,
  }
}

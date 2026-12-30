'use client'
/**
 * LiveInvitation — undangan di dalam editor desain. Menerima isi yang sedang diketik
 * dari halaman editor dan langsung menampilkannya, sebelum disimpan.
 */
import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react'
import { InvitationRenderer } from '@/presentation/invitation/renderer/InvitationRenderer'
import type { InvitationRenderDTO } from '@/core/entities/invitation-render.entity'
import { EDITOR_READY, EDITOR_STATE, type EditorState } from '@/lib/editor-preview'
import { TextReporter } from './TextReporter'

const isCover = (type: string) => type.split('_')[0] === 'cover'

const noSubscribe = () => () => {}

interface Props {
  data: InvitationRenderDTO
  /** Label draft: disembunyikan di dalam editor, tetap tampil bila alamat ini dibuka langsung */
  draftLabel: ReactNode
}

export function LiveInvitation({ data, draftLabel }: Props) {
  const standalone = useSyncExternalStore(noSubscribe, () => window.parent === window, () => false)
  const [state, setState] = useState<EditorState | null>(null)

  useEffect(() => {
    if (window.parent === window) return
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== window.parent) return
      if (e.data?.type === EDITOR_STATE) setState(e.data as EditorState)
    }
    window.addEventListener('message', onMessage)
    window.parent.postMessage({ type: EDITOR_READY }, window.location.origin)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  const focused = state?.sections.find((s) => s.id === state.focus?.id)
  // Sampul menutupi seluruh layar: lepas saat bagian lain sedang diedit
  const pastCover = Boolean(focused && !isCover(focused.type))
  const focusId = state?.focus?.id
  const focusAt = state?.focus?.at

  useEffect(() => {
    // silent: menu bawah tampil, tetapi musik tidak ikut berbunyi
    if (pastCover) window.dispatchEvent(new CustomEvent('invitation-opened', { detail: { silent: true } }))
  }, [pastCover])

  useEffect(() => {
    if (!focusId) return
    // Beri waktu sampul dilepas dan bagian baru dirender
    const timer = setTimeout(() => {
      const el = document.getElementById(`section-${focusId}`)
      // Bukan scrollIntoView: itu ikut menggulir halaman editor dan bingkai pratinjaunya
      if (el && el.offsetHeight > 0) window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top, behavior: 'smooth' })
    }, 80)
    return () => clearTimeout(timer)
  }, [focusId, focusAt])

  if (!state) return <>{standalone && draftLabel}<InvitationRenderer data={data} /></>

  return (
    <>
    <TextReporter state={state} />
    <InvitationRenderer
      data={{
        ...data,
        // Lagu dipilih di bagian Musik; kolom lama tidak boleh menimpanya
        musicUrl: state.sections.some((s) => 'musicUrl' in s.props) ? null : data.musicUrl,
        events: state.events ?? data.events,
        timezone: state.timezone ?? data.timezone,
        template: {
          ...data.template,
          themeConfig: {
            version: 1,
            theme: state.theme,
            sections: pastCover ? state.sections.filter((s) => !isCover(s.type)) : state.sections,
          },
        },
      }}
    />
    </>
  )
}

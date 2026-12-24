/**
 * Pesan antara editor desain (dashboard) dan pratinjau undangan di dalam iframe.
 * Keduanya satu situs; penerima wajib memeriksa origin dan pengirimnya.
 */
import type { WeddingEventDTO } from '@/core/entities/invitation-render.entity'

export const EDITOR_STATE = 'aap-editor-state'
export const EDITOR_READY = 'aap-editor-ready'

export interface EditorState {
  type: typeof EDITOR_STATE
  theme: Record<string, unknown>
  sections: { id: string; type: string; enabled: boolean; props: Record<string, unknown> }[]
  /** null = acara belum diubah, pakai yang tersimpan */
  events: WeddingEventDTO[] | null
  timezone: string | null
  /** Bagian yang sedang diedit; `at` berubah setiap kali diminta menggulir ke sana */
  focus: { id: string; at: number } | null
}

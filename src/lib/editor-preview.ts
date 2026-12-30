/**
 * Pesan antara editor desain (dashboard) dan pratinjau undangan di dalam iframe.
 * Keduanya satu situs; penerima wajib memeriksa origin dan pengirimnya.
 */
import type { WeddingEventDTO } from '@/core/entities/invitation-render.entity'

export const EDITOR_STATE = 'aap-editor-state'
export const EDITOR_READY = 'aap-editor-ready'
export const EDITOR_TEXTS = 'aap-editor-texts'

export interface EditorState {
  type: typeof EDITOR_STATE
  theme: Record<string, unknown>
  sections: { id: string; type: string; enabled: boolean; props: Record<string, unknown> }[]
  /** null = acara belum diubah, pakai yang tersimpan */
  events: WeddingEventDTO[] | null
  timezone: string | null
  /** Bagian yang sedang diedit; `at` berubah setiap kali diminta menggulir ke sana */
  focus: { id: string; at: number } | null
  /** Teks yang sedang diatur gayanya */
  selected?: TextRef | null
}

/** Teks-teks di satu bagian; letaknya berupa jalur elemen (lihat lib/text-styles) */
export interface TextRef {
  sectionId: string
  paths: string[]
}

/** Tampilan teks saat ini di undangan, sebagai nilai awal kontrol */
export interface TextInfo {
  text: string
  color: string
  size: number
  bold: boolean
  italic: boolean
  underline: boolean
  transform: string
  align: string
  spacing: number
  lineHeight: number
}

/** Dari pratinjau ke editor: semua teks di bagian yang sedang diedit */
export interface EditorTexts {
  type: typeof EDITOR_TEXTS
  sectionId: string
  texts: {
    path: string
    info: TextInfo
    /** Isian yang mengisi teks ini, mis. "groomFullName", "accounts.0.bankName", "events.0.date" */
    fields: string[]
  }[]
}

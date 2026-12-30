/**
 * Mencari isian mana yang mengisi teks mana di sebuah bagian undangan. Isi teks saja tidak cukup:
 * isian kosong bisa diganti data undangan, dan tanggal ditulis dengan format lain. Jadi tiap isian diberi
 * tanda, undangan digambar ulang, lalu dilihat teks mana yang berubah. Semua selesai sebelum layar digambar,
 * sehingga tidak terlihat.
 */
import type { WeddingEventDTO } from '@/core/entities/invitation-render.entity'
import type { EditorState } from '@/lib/editor-preview'

/** Isian yang bukan tulisan; memberinya tanda bisa merusak tampilan */
const NOT_TEXT = /^(id|align|layout|preset|icon|padding|height|duration|targetDate|textStyles)$|color|image|photo|url|font|style/i
const EVENT_TEXTS = ['name', 'location', 'dresscode', 'note'] as const
/** Angka hitung mundur berganti sendiri */
const TICKING = /^\d+\s*(hari|jam|menit|detik|days?|hours?|minutes?|seconds?)?$/i

const DAY = 86_400_000
const MINUTE = 60_000
const shift = (iso: string, ms: number) => new Date(new Date(iso).getTime() + ms).toISOString()

export const hasText = (el: Element): el is HTMLElement =>
  el instanceof HTMLElement && !el.matches('style,script,option') &&
  [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim())

export const textsIn = (section: Element) => [...section.querySelectorAll('*')].filter(hasText)

const ownText = (el: Element) =>
  [...el.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE).map((n) => n.textContent).join('')

/** Nomor isian acara di formulir; acara yang belum lengkap tidak ikut tampil, jadi nomornya ada di id */
const eventIndex = (event: WeddingEventDTO, i: number) => Number(/^draft-(\d+)$/.exec(event.id)?.[1] ?? i)

/**
 * @param show menggambar undangan dengan isi itu saat ini juga; null = isi sebenarnya
 */
export function linkFields(
  state: EditorState, sectionId: string, savedEvents: WeddingEventDTO[], show: (state: EditorState | null) => void,
): Map<Element, Set<string>> {
  const links = new Map<Element, Set<string>>()
  const link = (el: Element, field: string) => links.set(el, (links.get(el) ?? new Set()).add(field))
  const find = () => {
    const section = document.getElementById(`section-${sectionId}`)
    return section ? textsIn(section) : []
  }
  const target = state.sections.find((s) => s.id === sectionId)
  if (!target) return links
  const events = state.events ?? savedEvents
  const hasEvents = target.type.split('_')[0] === 'event'

  try {
    // Isian kosong diuji terpisah: isinya bisa menggantikan isian lain di tempat yang sama
    for (const empty of [false, true]) {
      const fields: string[] = []
      const mark = (field: string, value: string | null | undefined) => {
        if (!value?.trim() !== empty || /^https?:/.test(value ?? '')) return value
        const tag = `\u2063${fields.push(field) - 1}\u2063`
        // Teks yang dipecah per koma atau baris tetap dikenali di tiap potongannya
        return value?.trim() ? value.replace(/(?=[,\n])/g, tag) + tag : tag
      }
      const props = Object.fromEntries(Object.entries(target.props).map(([key, value]) => {
        if (NOT_TEXT.test(key)) return [key, value]
        if (value === null || typeof value === 'string') return [key, mark(key, value)]
        if (!Array.isArray(value)) return [key, value]
        return [key, value.map((item, i) => (item && typeof item === 'object'
          ? Object.fromEntries(Object.entries(item).map(([k, v]) =>
              [k, typeof v === 'string' && !NOT_TEXT.test(k) ? mark(`${key}.${i}.${k}`, v) : v]))
          : item))]
      }))
      const marked = !hasEvents ? state.events : events.map((event, i) => ({
        ...event,
        ...Object.fromEntries(EVENT_TEXTS.map((k) => [k, mark(`events.${eventIndex(event, i)}.${k}`, event[k])])),
      }))
      if (!fields.length) continue
      show({ ...state, events: marked, sections: state.sections.map((s) => (s === target ? { ...s, props } : s)) })
      for (const el of find()) {
        for (const [, n] of ownText(el).matchAll(/\u2063(\d+)\u2063/g)) link(el, fields[Number(n)])
      }
    }

    if (hasEvents) {
      show(null)
      const before = new Map(find().map((el) => [el, ownText(el)]))
      events.forEach((event, i) => {
        const end = event.endTime ?? shift(event.startTime, 60 * MINUTE)
        const changes = {
          date: { startTime: shift(event.startTime, DAY), endTime: event.endTime && shift(event.endTime, DAY) },
          startTime: { startTime: shift(event.startTime, MINUTE) },
          endTime: { endTime: shift(end, MINUTE) },
        }
        for (const [key, change] of Object.entries(changes)) {
          show({ ...state, events: events.map((e) => (e === event ? { ...e, ...change } : e)) })
          for (const [el, text] of before) {
            if (el.isConnected && ownText(el) !== text && !TICKING.test(text.trim())) link(el, `events.${eventIndex(event, i)}.${key}`)
          }
        }
      })
    }
  } finally {
    show(null)
  }
  return links
}

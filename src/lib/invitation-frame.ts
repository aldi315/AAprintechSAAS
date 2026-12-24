/** Tulisan di bingkai Filter Selfie undangan: diambil dari nama, jenis acara, dan tanggal acara pertama. */
import { displayNames, eventKindOf, joinNames } from './event-kinds'
import { toLocalParts } from './event-time'
import { longDate } from './story-filters'

interface FrameSource {
  groomName: string
  brideName: string
  timezone: string
  template: { name: string }
  /** Terurut dari yang paling awal */
  events: { startTime: Date | string }[]
}

export function invitationFrameText({ groomName, brideName, timezone, template, events }: FrameSource) {
  const kind = eventKindOf(template.name)
  const names = kind.single || !brideName.trim() ? joinNames(groomName, brideName) : displayNames(groomName, brideName)
  const start = events[0] && new Date(events[0].startTime).toISOString()
  return {
    names,
    solo: kind.single,
    date: longDate(toLocalParts(start, timezone).date),
    // Pernikahan memakai judul bawaan tiap desain; acara umum cukup namanya
    heading: kind.key === 'wedding' ? undefined : kind.key === 'acara' ? '' : kind.metaTitle(names).replace(names, '').trim().toUpperCase(),
  }
}

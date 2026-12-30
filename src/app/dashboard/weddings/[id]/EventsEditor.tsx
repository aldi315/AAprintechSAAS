'use client'
/**
 * EventsEditor — tanggal, jam, dan tempat tiap acara undangan.
 * Isinya dipegang SchemaEditor: tampil langsung di pratinjau dan disimpan bersama desain.
 */
import { CalendarDays, Clock, MapPin, Plus, Shirt, StickyNote, Trash2 } from 'lucide-react'
import type { EventFormInput } from '../_actions/event.actions'
import { TIMEZONES, fromLocalParts, toLocalParts, tzLabel } from '@/lib/event-time'
import type { WeddingEventDTO } from '@/core/entities/invitation-render.entity'
import type { EventKind } from '@/lib/event-kinds'
import { FieldStyleButton, FieldStylePanel } from '@/presentation/components/text-style/FieldStyle'

export type EventRow = Required<EventFormInput>
export interface EventDraft { timezone: string; events: EventRow[] }

export interface InitialEvent {
  name: string
  startTime: string
  endTime: string | null
  location: string | null
  mapsUrl: string | null
  dresscode: string | null
  note: string | null
}

const NAME_SUGGESTIONS: Record<EventKind, string[]> = {
  wedding: ['Akad Nikah', 'Pemberkatan', 'Resepsi', 'Ngunduh Mantu'],
  engagement: ['Lamaran', 'Tukar Cincin'],
  anniversary: ['Perayaan Anniversary', 'Makan Malam'],
  birthday: ['Pesta Ulang Tahun', 'Syukuran'],
  khitanan: ['Tasyakuran Khitanan', 'Walimatul Khitan'],
  aqiqah: ['Tasyakuran Aqiqah'],
  'bridal-shower': ['Bridal Shower'],
  wisuda: ['Syukuran Wisuda'],
  walimatussafar: ['Walimatussafar Umroh', 'Walimatussafar Haji'],
  acara: ['Acara Utama', 'Pembukaan', 'Sesi 1', 'Gladi Resik'],
}

const inputClass =
  'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20'

const blank = (name = ''): EventRow => ({ name, date: '', startTime: '', endTime: '', location: '', mapsUrl: '', dresscode: '', note: '' })
const suggestionsOf = (kind: EventKind) => NAME_SUGGESTIONS[kind] ?? NAME_SUGGESTIONS.wedding

export function toEventDraft(initialEvents: InitialEvent[], initialTz: string, kind: EventKind): EventDraft {
  return {
    timezone: TIMEZONES.some((t) => t.value === initialTz) ? initialTz : 'Asia/Jakarta',
    events: initialEvents.length
      ? initialEvents.map((e) => {
          const start = toLocalParts(e.startTime, initialTz)
          return {
            name: e.name,
            date: start.date,
            startTime: start.time,
            endTime: toLocalParts(e.endTime, initialTz).time,
            location: e.location ?? '',
            mapsUrl: e.mapsUrl ?? '',
            dresscode: e.dresscode ?? '',
            note: e.note ?? '',
          }
        })
      : [blank(suggestionsOf(kind)[0])],
  }
}

/** Bentuk acara untuk pratinjau; acara yang tanggal/jamnya belum lengkap dilewati */
export function previewEvents({ timezone, events }: EventDraft): WeddingEventDTO[] {
  return events
    .flatMap((e, i) => {
      const start = fromLocalParts(e.date, e.startTime, timezone)
      if (!start) return []
      return [{
        id: `draft-${i}`,
        name: e.name,
        startTime: start.toISOString(),
        endTime: fromLocalParts(e.date, e.endTime, timezone)?.toISOString() ?? null,
        location: e.location || null,
        mapsUrl: /^https?:\/\//i.test(e.mapsUrl) ? e.mapsUrl : null,
        dresscode: e.dresscode || null,
        note: e.note || null,
      }]
    })
    .sort((a, b) => a.startTime.localeCompare(b.startTime))
}

interface Props {
  weddingId: string
  kind: EventKind
  value: EventDraft
  onChange: (value: EventDraft) => void
}

export function EventsEditor({ weddingId, kind, value, onChange }: Props) {
  const { timezone, events } = value
  const suggestions = suggestionsOf(kind)
  const setEvents = (next: EventRow[]) => onChange({ timezone, events: next })
  const update = (i: number, key: keyof EventRow, v: string) => setEvents(events.map((e, j) => (j === i ? { ...e, [key]: v } : e)))

  const unused = suggestions.find((s) => !events.some((e) => e.name === s))

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
        <div>
          <p className="text-sm font-semibold text-slate-800">Zona waktu</p>
          <p className="text-xs text-slate-500">Jam acara ditulis dalam zona ini.</p>
        </div>
        <div className="flex rounded-lg bg-slate-100 p-1">
          {TIMEZONES.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => onChange({ timezone: t.value, events })}
              className={`rounded-md px-3 py-1.5 text-sm font-semibold transition ${
                timezone === t.value ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <datalist id={`event-names-${weddingId}`}>
        {suggestions.map((s) => <option key={s} value={s} />)}
      </datalist>

      {events.length === 0 && (
        <p className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-6 text-center text-sm text-slate-500">
          Belum ada acara. Bagian Acara di undangan tidak ditampilkan sampai acara ditambahkan.
        </p>
      )}

      {events.map((e, i) => (
        <div key={i} className="@container overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-slate-100 bg-slate-50/70 px-4 py-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <CalendarDays className="h-4 w-4" />
            </span>
            <input
              value={e.name}
              list={`event-names-${weddingId}`}
              onChange={(ev) => update(i, 'name', ev.target.value)}
              placeholder="Nama acara, mis. Resepsi"
              className="min-w-40 flex-1 bg-transparent text-sm font-semibold text-slate-800 placeholder:font-normal placeholder:text-slate-400 focus:outline-none"
              aria-label={`Nama acara ${i + 1}`}
            />
            <div className="ml-auto flex items-center gap-3">
              <FieldStyleButton field={`events.${i}.name`} label="nama acara" />
              <button
                type="button"
                onClick={() => setEvents(events.filter((_, j) => j !== i))}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-slate-400 hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="h-3.5 w-3.5" /> Hapus
              </button>
            </div>
          </div>
          <FieldStylePanel field={`events.${i}.name`} />

          <div className="grid grid-cols-2 gap-4 p-4 @lg:grid-cols-3">
            <div className="space-y-1.5 col-span-2 @lg:col-span-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor={`event-date-${i}`} className="flex items-center gap-1.5 text-xs font-semibold text-slate-600"><CalendarDays className="h-3.5 w-3.5" /> Tanggal</label>
                <FieldStyleButton field={`events.${i}.date`} label="tanggal" />
              </div>
              <FieldStylePanel field={`events.${i}.date`} />
              <input id={`event-date-${i}`} type="date" value={e.date} onChange={(ev) => update(i, 'date', ev.target.value)} className={inputClass} />
            </div>
            <div className="space-y-1.5 col-span-2 @lg:col-span-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor={`event-startTime-${i}`} className="flex items-center gap-1.5 text-xs font-semibold text-slate-600"><Clock className="h-3.5 w-3.5" /> Mulai ({tzLabel(timezone)})</label>
                <FieldStyleButton field={`events.${i}.startTime`} label="jam mulai" />
              </div>
              <FieldStylePanel field={`events.${i}.startTime`} />
              <input id={`event-startTime-${i}`} type="time" value={e.startTime} onChange={(ev) => update(i, 'startTime', ev.target.value)} className={inputClass} />
            </div>
            <div className="space-y-1.5 col-span-2 @lg:col-span-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor={`event-endTime-${i}`} className="flex items-center gap-1.5 text-xs font-semibold text-slate-600"><Clock className="h-3.5 w-3.5" /> Selesai <span className="font-normal text-slate-400">(opsional)</span></label>
                <FieldStyleButton field={`events.${i}.endTime`} label="jam selesai" />
              </div>
              <FieldStylePanel field={`events.${i}.endTime`} />
              <input id={`event-endTime-${i}`} type="time" value={e.endTime} onChange={(ev) => update(i, 'endTime', ev.target.value)} className={inputClass} />
            </div>

            <div className="space-y-1.5 col-span-2 @lg:col-span-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor={`event-location-${i}`} className="flex items-center gap-1.5 text-xs font-semibold text-slate-600"><MapPin className="h-3.5 w-3.5" /> Tempat & alamat</label>
                <FieldStyleButton field={`events.${i}.location`} label="tempat" />
              </div>
              <FieldStylePanel field={`events.${i}.location`} />
              <textarea id={`event-location-${i}`}
                rows={2}
                value={e.location}
                onChange={(ev) => update(i, 'location', ev.target.value)}
                placeholder="Gedung Serbaguna Melati, Jl. Melati No. 12, Banjarmasin"
                className={`${inputClass} resize-y`}
              />
            </div>
            <label className="space-y-1.5 col-span-2 @lg:col-span-3">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-600"><MapPin className="h-3.5 w-3.5" /> Link Google Maps <span className="font-normal text-slate-400">(opsional)</span></span>
              <input type="url" value={e.mapsUrl} onChange={(ev) => update(i, 'mapsUrl', ev.target.value)} placeholder="https://maps.app.goo.gl/…" className={inputClass} />
            </label>
            <div className="space-y-1.5 col-span-2 @lg:col-span-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor={`event-dresscode-${i}`} className="flex items-center gap-1.5 text-xs font-semibold text-slate-600"><Shirt className="h-3.5 w-3.5" /> Dress code <span className="font-normal text-slate-400">(opsional)</span></label>
                <FieldStyleButton field={`events.${i}.dresscode`} label="dress code" />
              </div>
              <FieldStylePanel field={`events.${i}.dresscode`} />
              <input id={`event-dresscode-${i}`} value={e.dresscode} onChange={(ev) => update(i, 'dresscode', ev.target.value)} placeholder="Putih & emas" className={inputClass} />
            </div>
            <div className="space-y-1.5 col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor={`event-note-${i}`} className="flex items-center gap-1.5 text-xs font-semibold text-slate-600"><StickyNote className="h-3.5 w-3.5" /> Catatan <span className="font-normal text-slate-400">(opsional)</span></label>
                <FieldStyleButton field={`events.${i}.note`} label="catatan" />
              </div>
              <FieldStylePanel field={`events.${i}.note`} />
              <input id={`event-note-${i}`} value={e.note} onChange={(ev) => update(i, 'note', ev.target.value)} placeholder="Parkir di basement" className={inputClass} />
            </div>
          </div>
        </div>
      ))}

      {events.length < 6 && (
        <button
          type="button"
          onClick={() => setEvents([...events, blank(unused ?? '')])}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-white py-3 text-sm font-medium text-slate-600 hover:border-primary hover:text-primary"
        >
          <Plus className="h-4 w-4" /> Tambah acara{unused ? ` (mis. ${unused})` : ''}
        </button>
      )}
    </div>
  )
}

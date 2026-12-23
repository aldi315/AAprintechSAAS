'use client'
/**
 * EventsEditor — tanggal, jam, dan tempat tiap acara undangan.
 * Dipakai di halaman edit undangan dashboard.
 */
import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { CalendarDays, Clock, MapPin, Plus, Shirt, StickyNote, Trash2 } from 'lucide-react'
import { saveEventsAction, type EventFormInput } from '../_actions/event.actions'
import { TIMEZONES, toLocalParts, tzLabel } from '@/lib/event-time'
import type { EventKind } from '@/lib/event-kinds'

type EventRow = Required<EventFormInput>

interface InitialEvent {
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

interface Props {
  weddingId: string
  timezone: string
  kind: EventKind
  initialEvents: InitialEvent[]
  /** Mode wizard */
  saveLabel?: string
  onSaved?: () => void
  extraActions?: React.ReactNode
}

export function EventsEditor({ weddingId, timezone: initialTz, kind, initialEvents, saveLabel = 'Simpan Acara', onSaved, extraActions }: Props) {
  const router = useRouter()
  const suggestions = NAME_SUGGESTIONS[kind] ?? NAME_SUGGESTIONS.wedding
  const blank = (name = ''): EventRow => ({ name, date: '', startTime: '', endTime: '', location: '', mapsUrl: '', dresscode: '', note: '' })

  const [timezone, setTimezone] = useState(TIMEZONES.some((t) => t.value === initialTz) ? initialTz : 'Asia/Jakarta')
  const [events, setEvents] = useState<EventRow[]>(() =>
    initialEvents.length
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
      : [blank(suggestions[0])],
  )
  const [pending, start] = useTransition()
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  const update = (i: number, key: keyof EventRow, value: string) => {
    setEvents((list) => list.map((e, j) => (j === i ? { ...e, [key]: value } : e)))
    setSaved(false)
  }

  const save = () => {
    setError('')
    start(async () => {
      const res = await saveEventsAction({ weddingId, timezone, events })
      if (!res.success) {
        setError(res.error ?? 'Gagal menyimpan acara.')
        return
      }
      setSaved(true)
      router.refresh()
      onSaved?.()
    })
  }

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
              onClick={() => { setTimezone(t.value); setSaved(false) }}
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
          <div className="flex items-center gap-3 border-b border-slate-100 bg-slate-50/70 px-4 py-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <CalendarDays className="h-4 w-4" />
            </span>
            <input
              value={e.name}
              list={`event-names-${weddingId}`}
              onChange={(ev) => update(i, 'name', ev.target.value)}
              placeholder="Nama acara, mis. Resepsi"
              className="min-w-0 flex-1 bg-transparent text-sm font-semibold text-slate-800 placeholder:font-normal placeholder:text-slate-400 focus:outline-none"
              aria-label={`Nama acara ${i + 1}`}
            />
            <button
              type="button"
              onClick={() => { setEvents((list) => list.filter((_, j) => j !== i)); setSaved(false) }}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-slate-400 hover:bg-red-50 hover:text-red-600"
            >
              <Trash2 className="h-3.5 w-3.5" /> Hapus
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4 p-4 @lg:grid-cols-3">
            <label className="space-y-1.5 col-span-2 @lg:col-span-1">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-600"><CalendarDays className="h-3.5 w-3.5" /> Tanggal</span>
              <input type="date" value={e.date} onChange={(ev) => update(i, 'date', ev.target.value)} className={inputClass} />
            </label>
            <label className="space-y-1.5">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-600"><Clock className="h-3.5 w-3.5" /> Mulai ({tzLabel(timezone)})</span>
              <input type="time" value={e.startTime} onChange={(ev) => update(i, 'startTime', ev.target.value)} className={inputClass} />
            </label>
            <label className="space-y-1.5">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-600"><Clock className="h-3.5 w-3.5" /> Selesai <span className="font-normal text-slate-400">(opsional)</span></span>
              <input type="time" value={e.endTime} onChange={(ev) => update(i, 'endTime', ev.target.value)} className={inputClass} />
            </label>

            <label className="space-y-1.5 col-span-2 @lg:col-span-3">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-600"><MapPin className="h-3.5 w-3.5" /> Tempat & alamat</span>
              <textarea
                rows={2}
                value={e.location}
                onChange={(ev) => update(i, 'location', ev.target.value)}
                placeholder="Gedung Serbaguna Melati, Jl. Melati No. 12, Banjarmasin"
                className={`${inputClass} resize-y`}
              />
            </label>
            <label className="space-y-1.5 col-span-2 @lg:col-span-3">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-600"><MapPin className="h-3.5 w-3.5" /> Link Google Maps <span className="font-normal text-slate-400">(opsional)</span></span>
              <input type="url" value={e.mapsUrl} onChange={(ev) => update(i, 'mapsUrl', ev.target.value)} placeholder="https://maps.app.goo.gl/…" className={inputClass} />
            </label>
            <label className="space-y-1.5">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-600"><Shirt className="h-3.5 w-3.5" /> Dress code <span className="font-normal text-slate-400">(opsional)</span></span>
              <input value={e.dresscode} onChange={(ev) => update(i, 'dresscode', ev.target.value)} placeholder="Putih & emas" className={inputClass} />
            </label>
            <label className="space-y-1.5 @lg:col-span-2">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-600"><StickyNote className="h-3.5 w-3.5" /> Catatan <span className="font-normal text-slate-400">(opsional)</span></span>
              <input value={e.note} onChange={(ev) => update(i, 'note', ev.target.value)} placeholder="Parkir di basement" className={inputClass} />
            </label>
          </div>
        </div>
      ))}

      {events.length < 6 && (
        <button
          type="button"
          onClick={() => { setEvents((list) => [...list, blank(unused ?? '')]); setSaved(false) }}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-white py-3 text-sm font-medium text-slate-600 hover:border-primary hover:text-primary"
        >
          <Plus className="h-4 w-4" /> Tambah acara{unused ? ` (mis. ${unused})` : ''}
        </button>
      )}

      {error && <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">{error}</div>}

      <div className="flex flex-wrap items-center gap-3">
        {extraActions}
        <button
          type="button"
          onClick={save}
          disabled={pending}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60"
        >
          {pending ? 'Menyimpan…' : saveLabel}
        </button>
        {saved && !onSaved && <span className="text-sm text-emerald-600">✓ Acara tersimpan</span>}
      </div>
    </div>
  )
}

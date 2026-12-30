'use client'
import { invitationPath } from '@/lib/wedding-meta'
/**
 * SchemaEditor — Main editor wrapper: section list + theme panel + live preview
 */
import { useCallback, useEffect, useMemo, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { updateSchemaAction } from '../../_actions/schema.actions'
import { saveEventsAction } from '../../_actions/event.actions'
import { EDITOR_STATE, type EditorState } from '@/lib/editor-preview'
import { withTextStyle } from '@/lib/text-styles'
import { useTextStyle } from '@/presentation/components/text-style/useTextStyle'
import { EditorWeddingContext } from './MediaFields'
import { SectionListEditor } from './SectionListEditor'
import { ThemeEditor } from './ThemeEditor'
import { LivePreview } from './LivePreview'
import { EventsEditor, previewEvents, toEventDraft, type EventDraft, type InitialEvent } from '../EventsEditor'
import type { EventKind } from '@/lib/event-kinds'
import { Button } from '@/presentation/dashboard/components/ui/Button'
import { Save, Eye, Palette, Layers, ArrowRight, PencilLine, Smartphone } from 'lucide-react'

interface SectionItem {
  id: string
  type: string
  enabled: boolean
  props: Record<string, unknown>
}

interface ThemeData {
  primaryColor: string
  secondaryColor: string
  accentColor: string
  backgroundColor: string
  textColor: string
  fontHeading: string
  fontScript: string
  fontBody: string
}

interface Props {
  weddingId: string
  weddingSlug: string
  initialSchema: {
    version: number
    theme: ThemeData
    sections: SectionItem[]
  }
  /** Langkah berikutnya (Bayar & terbit): disimpan dulu baru pindah */
  nextHref?: string
  /** Acara undangan: diisi lewat bagian Acara di editor */
  events?: {
    timezone: string
    kind: EventKind
    initialEvents: InitialEvent[]
  }
}

export function SchemaEditor({ weddingId, weddingSlug, initialSchema, nextHref, events }: Props) {
  const router = useRouter()
  const [sections, setSectionsState] = useState<SectionItem[]>(initialSchema.sections)
  const [theme, setThemeState] = useState<ThemeData>(initialSchema.theme)
  const [eventDraft, setEventDraft] = useState<EventDraft | null>(() =>
    events ? toEventDraft(events.initialEvents, events.timezone, events.kind) : null)
  const [eventsChanged, setEventsChanged] = useState(false)
  const [activeTab, setActiveTab] = useState<'sections' | 'theme'>('sections')
  // Layar kecil: editor dan pratinjau bergantian
  const [view, setView] = useState<'edit' | 'preview'>('edit')
  const [focus, setFocus] = useState<EditorState['focus']>(null)
  const text = useTextStyle()
  const [isPending, startTransition] = useTransition()
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  // Nomor perubahan: yang diketik selagi menyimpan tetap terhitung belum disimpan
  const [revision, setRevision] = useState(0)
  const [savedRevision, setSavedRevision] = useState(0)
  const dirty = revision !== savedRevision

  const touch = useCallback(() => { setRevision((n) => n + 1); setSaved(false) }, [])
  const setSections = useCallback((update: (list: SectionItem[]) => SectionItem[]) => { setSectionsState(update); touch() }, [touch])
  const setTheme = (next: ThemeData) => { setThemeState(next); touch() }
  const setEvents = (next: EventDraft) => { setEventDraft(next); setEventsChanged(true); touch() }

  const preview = useMemo<EditorState>(() => ({
    type: EDITOR_STATE,
    theme: { ...theme },
    sections,
    events: eventsChanged && eventDraft ? previewEvents(eventDraft) : null,
    timezone: eventsChanged && eventDraft ? eventDraft.timezone : null,
    focus,
    ...text.preview,
  }), [theme, sections, eventsChanged, eventDraft, focus, text.preview])

  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const handleSave = (then?: () => void) => {
    setError('')
    setSaved(false)
    startTransition(async () => {
      try {
        if (eventsChanged && eventDraft) {
          const res = await saveEventsAction({ weddingId, ...eventDraft })
          if (!res.success) return setError(res.error ?? 'Gagal menyimpan acara.')
        }
        const result = await updateSchemaAction({ weddingId, sections, theme })
        if (!result.success) return setError(result.error ?? 'Gagal menyimpan.')
        setSavedRevision(revision)
        if (then) return then()
        setSaved(true)
      } catch {
        setError('Gagal menyimpan. Periksa koneksi internet, lalu coba lagi.')
      }
    })
  }

  const showPreview = () => {
    setView('preview')
    // Pratinjau yang tadinya tersembunyi belum bisa menggulir
    setFocus((f) => (f ? { ...f, at: f.at + 1 } : f))
  }

  const eventsEditor = events && eventDraft && (
    <EventsEditor weddingId={weddingId} kind={events.kind} value={eventDraft} onChange={setEvents} />
  )

  const tabs = [
    { key: 'sections' as const, label: 'Isi bagian', icon: Layers },
    { key: 'theme' as const, label: 'Warna & huruf', icon: Palette },
  ]

  return (
    <EditorWeddingContext.Provider value={weddingId}>
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
      <div className="sticky top-16 z-20 flex rounded-lg bg-slate-200 p-1 shadow-sm lg:hidden" role="group" aria-label="Tampilan editor">
        {([['edit', 'Edit', PencilLine], ['preview', 'Pratinjau', Smartphone]] as const).map(([key, label, Icon]) => (
          <button
            key={key}
            type="button"
            onClick={() => (key === 'preview' ? showPreview() : setView('edit'))}
            aria-pressed={view === key}
            className={`flex flex-1 items-center justify-center gap-2 rounded-md py-2 text-sm font-semibold ${view === key ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-600'}`}
          >
            <Icon className="h-4 w-4" /> {label}
          </button>
        ))}
      </div>

      {/* Left: Preview */}
      {/* Disembunyikan tanpa display:none, karena daftar gaya teks dibaca dari pratinjau */}
      <div className={`min-w-0 ${view === 'preview' ? '' : 'max-lg:invisible max-lg:fixed max-lg:inset-x-4 max-lg:top-0 max-lg:-z-10'}`}>
        <LivePreview src={`${invitationPath(weddingSlug)}?editor=1`} state={preview} onTexts={text.onTexts} />
      </div>

      {/* Right: Editor panel */}
      <div className={`min-w-0 space-y-4 ${view === 'edit' ? '' : 'hidden lg:block'}`}>
        {/* Tab switcher */}
        <div className="flex bg-slate-100 rounded-lg p-1">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === tab.key
                  ? 'bg-white text-slate-800 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Panel content */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 max-h-[70vh] overflow-y-auto">
          {activeTab === 'sections' && events && !sections.some((s) => s.type.split('_')[0] === 'event') && (
            <div className="mb-4 space-y-2 rounded-xl border border-slate-200 p-3">
              <h3 className="text-sm font-semibold text-slate-800">Acara</h3>
              {eventsEditor}
            </div>
          )}
          {activeTab === 'sections' ? (
            <SectionListEditor
              sections={sections}
              onChange={setSections}
              onFocus={(id) => { text.clear(); setFocus((f) => ({ id, at: (f?.at ?? 0) + 1 })) }}
              renderExtra={(section) => {
                if (!events) return null
                if (section.type.split('_')[0] === 'event') {
                  return eventsEditor
                }
                if (section.type.split('_')[0] === 'countdown') {
                  return <p className="text-xs text-slate-500">Hitung mundur memakai tanggal acara pertama di bagian <strong>Acara</strong>.</p>
                }
                return null
              }}
              textScope={{
                text,
                onChange: (sectionId, paths, change) => setSections((list) => withTextStyle(list, sectionId, paths, change)),
                hasButton: (field) => Boolean(events) || !field.startsWith('events.'),
              }}
            />
          ) : (
            <ThemeEditor theme={theme} onChange={setTheme} />
          )}
        </div>

        {/* Save bar */}
        <div className="flex flex-wrap items-center gap-3">
          <Button variant={nextHref ? 'secondary' : 'primary'} onClick={() => handleSave()} loading={isPending} icon={<Save className="w-4 h-4" />}>
            Simpan
          </Button>
          <a
            href={invitationPath(weddingSlug)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
          >
            <Eye className="w-4 h-4" /> Buka undangan
          </a>
          {nextHref && (
            <Button onClick={() => handleSave(() => router.push(nextHref))} loading={isPending} icon={<ArrowRight className="w-4 h-4" />}>
              Simpan & lanjut bayar
            </Button>
          )}
          {dirty && !isPending && <span className="text-sm text-amber-700">Ada perubahan yang belum disimpan</span>}
          {saved && !dirty && <span className="text-sm text-emerald-600">✓ Tersimpan</span>}
          {error && <span role="alert" className="text-sm text-red-600">{error}</span>}
        </div>
      </div>
    </div>
    </EditorWeddingContext.Provider>
  )
}

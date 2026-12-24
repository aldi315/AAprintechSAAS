'use client'
/** Isian foto & lagu di editor: unggah sendiri, pakai lagi file lama, atau pilih lagu dari admin. */
import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { Check, ImageOff, Images, Library, Loader2, Music, Upload, X } from 'lucide-react'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { uploadMediaAction } from '@/app/dashboard/media/_actions/media.actions'
import { listOwnMediaAction, listProvidedSongsAction, type OwnMedia } from '@/app/dashboard/media/_actions/picker.actions'
import type { Song } from '@/application/queries/song.queries'
import { AUDIO_ACCEPT, IMAGE_ACCEPT } from '@/lib/media-accept'
import { mediaTitle } from '@/lib/media-name'
import { shrinkPhoto } from '@/lib/shrink-photo'

type Kind = 'image' | 'audio'

/** Undangan yang sedang diedit; file unggahan dicatat atas undangan ini */
export const EditorWeddingContext = createContext('')

const buttonClass =
  'inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:border-primary hover:text-primary disabled:opacity-60'
const linkInputClass =
  'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20'

function useUpload(kind: Kind) {
  const weddingId = useContext(EditorWeddingContext)
  const [progress, setProgress] = useState('')
  const [error, setError] = useState('')

  /** Unggah satu per satu; mengembalikan URL yang berhasil */
  const upload = async (files: File[]): Promise<string[]> => {
    setError('')
    const urls: string[] = []
    const failed: string[] = []
    for (const [i, original] of files.entries()) {
      setProgress(files.length > 1 ? `Mengunggah ${i + 1}/${files.length}…` : 'Mengunggah…')
      try {
        const file = kind === 'image' ? await shrinkPhoto(original) : original
        const form = new FormData()
        form.append('file', file)
        form.append('weddingId', weddingId)
        form.append('kind', kind)
        const res = await uploadMediaAction(form)
        if (res.success && res.url) urls.push(res.url)
        else failed.push(`${original.name}: ${res.error ?? 'gagal diunggah.'}`)
      } catch {
        failed.push(`${original.name}: gagal diunggah. ${kind === 'audio' ? 'Ukuran lagu maksimal 15MB.' : 'Ukuran foto maksimal 5MB.'}`)
      }
    }
    setProgress('')
    setError(failed.join(' '))
    return urls
  }
  return { upload, progress, error }
}

function UploadButton({ kind, multiple = false, label, onUploaded }: { kind: Kind; multiple?: boolean; label: string; onUploaded: (urls: string[]) => void }) {
  const { upload, progress, error } = useUpload(kind)
  const inputRef = useRef<HTMLInputElement>(null)
  return (
    <>
      <button type="button" onClick={() => inputRef.current?.click()} disabled={Boolean(progress)} className={buttonClass}>
        {progress ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
        {progress || label}
      </button>
      <input
        ref={inputRef}
        type="file"
        multiple={multiple}
        accept={kind === 'audio' ? AUDIO_ACCEPT : IMAGE_ACCEPT}
        className="hidden"
        onChange={async (e) => {
          const files = [...(e.target.files ?? [])]
          e.target.value = ''
          if (!files.length) return
          const urls = await upload(files)
          if (urls.length) onUploaded(urls)
        }}
      />
      {error && <p role="alert" className="w-full text-xs text-red-600">{error}</p>}
    </>
  )
}

/** Jendela pilih file */
function MediaPicker({ kind, multiple = false, onClose, onPick }: { kind: Kind; multiple?: boolean; onClose: () => void; onPick: (urls: string[]) => void }) {
  const [tab, setTab] = useState<'provided' | 'own'>(kind === 'audio' ? 'provided' : 'own')
  const [songs, setSongs] = useState<Song[] | null>(null)
  const [own, setOwn] = useState<OwnMedia[] | null>(null)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(false)
  const [picked, setPicked] = useState<string[]>([])
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let active = true
    listOwnMediaAction(kind, page)
      .then((r) => {
        if (!active) return
        setOwn((prev) => (page === 1 ? r.items : [...(prev ?? []), ...r.items.filter((x) => !prev?.some((p) => p.id === x.id))]))
        setHasMore(r.hasMore)
      })
      .catch(() => active && setFailed(true))
    return () => { active = false }
  }, [kind, page])

  useEffect(() => {
    if (kind !== 'audio') return
    let active = true
    listProvidedSongsAction().then((r) => active && setSongs(r)).catch(() => active && setFailed(true))
    return () => { active = false }
  }, [kind])

  const choose = (url: string) => {
    if (!multiple) { onPick([url]); return }
    setPicked((list) => (list.includes(url) ? list.filter((u) => u !== url) : [...list, url]))
  }
  const list = kind === 'audio' && tab === 'provided' ? songs : own

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent className="flex max-h-[85vh] flex-col sm:max-w-2xl">
        <DialogTitle className="text-base font-semibold">{kind === 'audio' ? 'Pilih lagu' : 'Pilih foto'}</DialogTitle>

        {kind === 'audio' && (
          <div className="flex rounded-lg bg-slate-100 p-1">
            {([['provided', 'Dari AA Printech'], ['own', 'Lagu saya']] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`flex-1 rounded-md py-1.5 text-sm font-medium ${tab === key ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'}`}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        <div className="min-h-40 flex-1 overflow-y-auto">
          {failed ? (
            <p className="py-10 text-center text-sm text-red-600">Daftar file gagal dimuat. Tutup lalu coba lagi.</p>
          ) : !list ? (
            <p className="flex items-center justify-center gap-2 py-10 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" /> Memuat…</p>
          ) : list.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500">
              {kind === 'image' ? 'Belum ada foto. Foto yang Anda unggah akan muncul di sini.'
                : tab === 'own' ? 'Belum ada lagu. Lagu yang Anda unggah akan muncul di sini.' : 'Belum ada lagu yang disediakan.'}
            </p>
          ) : kind === 'image' ? (
            <div className="grid grid-cols-3 gap-2 p-1 sm:grid-cols-5">
              {list.map((m) => {
                const on = picked.includes(m.url)
                return (
                  <button
                    key={m.url}
                    type="button"
                    onClick={() => choose(m.url)}
                    title={m.title}
                    aria-label={`Pilih ${m.title}`}
                    aria-pressed={multiple ? on : undefined}
                    className={`relative aspect-square overflow-hidden rounded-lg border ${on ? 'border-primary ring-2 ring-primary' : 'border-slate-200 hover:border-primary'}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={m.url} alt="" loading="lazy" className="h-full w-full object-cover" />
                    {on && <span className="absolute right-1 top-1 rounded-full bg-primary p-0.5 text-primary-foreground"><Check className="h-3.5 w-3.5" /></span>}
                  </button>
                )
              })}
            </div>
          ) : (
            <ul className="space-y-2 p-1">
              {list.map((m) => (
                <li key={m.url} className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 p-2.5">
                  <span className="flex min-w-0 flex-1 basis-40 items-center gap-2 text-sm text-slate-800">
                    <Music className="h-4 w-4 shrink-0 text-primary" /> <span className="truncate">{m.title}</span>
                  </span>
                  <audio controls preload="none" src={m.url} className="h-8 w-44" />
                  <button type="button" onClick={() => choose(m.url)} className="rounded-lg bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:opacity-90">
                    Pilih
                  </button>
                </li>
              ))}
            </ul>
          )}
          {list === own && hasMore && !failed && (
            <button type="button" onClick={() => setPage((p) => p + 1)} className={`${buttonClass} mt-3 w-full`}>Tampilkan lebih banyak</button>
          )}
        </div>

        {multiple && (
          <button
            type="button"
            disabled={!picked.length}
            onClick={() => onPick(picked)}
            className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50"
          >
            {picked.length ? `Tambahkan ${picked.length} foto` : 'Pilih foto dulu'}
          </button>
        )}
      </DialogContent>
    </Dialog>
  )
}

function PasteLink({ placeholder, onAdd }: { placeholder: string; onAdd: (url: string) => void }) {
  const [draft, setDraft] = useState('')
  const url = draft.trim()
  const valid = /^https?:\/\/\S+$/i.test(url)
  const add = () => { if (valid) { onAdd(url); setDraft('') } }
  return (
    <details className="w-full text-xs text-slate-500">
      <summary className="cursor-pointer select-none hover:text-slate-700">Atau tempel link</summary>
      <div className="mt-2 flex gap-2">
        <input
          type="url"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add() } }}
          placeholder={placeholder}
          className={linkInputClass}
        />
        <button type="button" onClick={add} disabled={!valid} className={buttonClass}>Pakai</button>
      </div>
    </details>
  )
}

function Thumb({ src, className = '' }: { src: string; className?: string }) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) {
    return (
      <span className={`flex items-center justify-center rounded-lg border border-dashed border-slate-300 bg-white text-slate-300 ${className}`}>
        <ImageOff className="h-5 w-5" />
      </span>
    )
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" onError={() => setFailed(true)} className={`rounded-lg border border-slate-200 object-cover ${className}`} />
}

export function ImageField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [picking, setPicking] = useState(false)
  return (
    <div className="flex items-start gap-3">
      <Thumb key={value} src={value} className="h-20 w-20 shrink-0" />
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
        <UploadButton kind="image" label="Unggah foto" onUploaded={([url]) => onChange(url)} />
        <button type="button" onClick={() => setPicking(true)} className={buttonClass}><Images className="h-4 w-4" /> Foto saya</button>
        {value && (
          <button type="button" onClick={() => onChange('')} className="text-xs font-medium text-slate-500 hover:text-red-600">Hapus foto</button>
        )}
        <PasteLink placeholder="https://…" onAdd={onChange} />
      </div>
      {picking && <MediaPicker kind="image" onClose={() => setPicking(false)} onPick={([url]) => { onChange(url); setPicking(false) }} />}
    </div>
  )
}

export function ImageListField({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const [picking, setPicking] = useState(false)
  // Unggahan bisa berlangsung lama: tambahkan ke daftar terbaru, bukan daftar saat tombol diklik
  const latest = useRef(value)
  useEffect(() => { latest.current = value }, [value])
  const add = (urls: string[]) => onChange([...latest.current, ...urls])
  return (
    <div className="space-y-2">
      {value.length > 0 ? (
        <div className="grid grid-cols-4 gap-2">
          {value.map((src, i) => (
            <div key={`${src}-${i}`} className="group relative">
              <Thumb src={src} className="aspect-square w-full" />
              <button
                type="button"
                onClick={() => onChange(value.filter((_, j) => j !== i))}
                className="absolute right-1 top-1 rounded-full bg-black/60 p-0.5 text-white opacity-90 hover:bg-red-600"
                aria-label="Hapus foto"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="rounded-lg border border-dashed border-slate-300 bg-white px-3 py-3 text-center text-xs text-slate-500">
          Belum ada foto. Contoh foto dari template akan dipakai.
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <UploadButton kind="image" multiple label="Unggah foto" onUploaded={add} />
        <button type="button" onClick={() => setPicking(true)} className={buttonClass}><Images className="h-4 w-4" /> Foto saya</button>
        <PasteLink placeholder="https://…" onAdd={(url) => add([url])} />
      </div>
      {picking && <MediaPicker kind="image" multiple onClose={() => setPicking(false)} onPick={(urls) => { add(urls); setPicking(false) }} />}
    </div>
  )
}

export function MusicField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [picking, setPicking] = useState(false)
  return (
    <div className="space-y-2">
      <div className="rounded-lg border border-slate-200 bg-white p-3">
        {value ? (
          <>
            <div className="mb-2 flex items-center gap-2 text-sm text-slate-800">
              <Music className="h-4 w-4 shrink-0 text-primary" />
              <span className="min-w-0 flex-1 truncate font-medium">{mediaTitle(value)}</span>
              <button type="button" onClick={() => onChange('')} className="text-xs font-medium text-slate-500 hover:text-red-600">Hapus lagu</button>
            </div>
            <audio key={value} controls preload="none" src={value} className="h-9 w-full" />
          </>
        ) : (
          <p className="flex items-center gap-2 text-sm text-slate-500"><Music className="h-4 w-4" /> Undangan ini tanpa musik</p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => setPicking(true)} className={buttonClass}><Library className="h-4 w-4" /> Pilih lagu</button>
        <UploadButton kind="audio" label="Unggah lagu" onUploaded={([url]) => onChange(url)} />
        <PasteLink placeholder="https://…/lagu.mp3" onAdd={onChange} />
      </div>
      {picking && <MediaPicker kind="audio" onClose={() => setPicking(false)} onPick={([url]) => { onChange(url); setPicking(false) }} />}
    </div>
  )
}

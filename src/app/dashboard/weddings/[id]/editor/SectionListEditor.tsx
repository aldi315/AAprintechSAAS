'use client'
/**
 * SectionListEditor — daftar bagian undangan (urutan, tampil/sembunyi) dan form isinya.
 * Jenis isian ditebak dari nama & nilai properti (lihat section-fields.ts).
 */
import { useState } from 'react'
import { Switch } from '@headlessui/react'
import { ArrowDown, ArrowUp, ChevronDown, EyeOff, ImageOff, Plus, Trash2, X } from 'lucide-react'
import { LIST_SHAPES, fieldKind, fieldLabel, sectionMeta, sectionSummary, sortFields, type FieldKind } from './section-fields'

interface SectionItem {
  id: string
  type: string
  enabled: boolean
  props: Record<string, unknown>
}

interface Props {
  sections: SectionItem[]
  onChange: (sections: SectionItem[]) => void
  /** Isian khusus di atas isian bagian, mis. daftar acara untuk bagian Acara */
  renderExtra?: (section: SectionItem) => React.ReactNode
}

const inputClass =
  'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20'

export function SectionListEditor({ sections, onChange, renderExtra }: Props) {
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const toggleEnable = (id: string) => {
    onChange(sections.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s)))
  }

  const moveSection = (index: number, direction: -1 | 1) => {
    const target = index + direction
    if (target < 0 || target >= sections.length) return
    const next = [...sections]
    ;[next[index], next[target]] = [next[target], next[index]]
    onChange(next)
  }

  const updateProp = (id: string, key: string, value: unknown) => {
    onChange(sections.map((s) => (s.id === id ? { ...s, props: { ...s.props, [key]: value } } : s)))
  }

  return (
    <div className="space-y-3">
      <div>
        <h3 className="text-sm font-semibold text-slate-800">Bagian undangan</h3>
        <p className="text-xs text-slate-500">Klik bagian untuk mengubah isinya. Atur urutan dengan panah, sembunyikan yang tidak perlu.</p>
      </div>

      <ul className="space-y-2">
        {sections.map((section, index) => {
          const meta = sectionMeta(section.type)
          const Icon = meta.icon
          const open = expandedId === section.id
          const summary = sectionSummary(section.props)
          const fields = sortFields(Object.entries(section.props))
          const extra = open ? renderExtra?.(section) : null

          return (
            <li
              key={section.id}
              className={`overflow-hidden rounded-xl border bg-white transition-shadow ${
                open ? 'border-primary/40 shadow-md ring-1 ring-primary/10' : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center gap-2 p-2.5">
                <button
                  type="button"
                  onClick={() => setExpandedId(open ? null : section.id)}
                  className="flex min-w-0 flex-1 items-center gap-3 rounded-lg p-1 text-left"
                  aria-expanded={open}
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                      section.enabled ? 'bg-primary/10 text-primary' : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    <Icon className="h-[18px] w-[18px]" />
                  </span>
                  <span className="min-w-0">
                    <span className={`flex items-center gap-1.5 text-sm font-semibold ${section.enabled ? 'text-slate-800' : 'text-slate-400'}`}>
                      {meta.label}
                      {!section.enabled && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                          <EyeOff className="h-3 w-3" /> disembunyikan
                        </span>
                      )}
                    </span>
                    <span className="block truncate text-xs text-slate-500">{summary || meta.hint}</span>
                  </span>
                </button>

                <div className="flex shrink-0 items-center gap-1">
                  <div className="flex flex-col">
                    <button
                      type="button"
                      onClick={() => moveSection(index, -1)}
                      disabled={index === 0}
                      title="Naikkan"
                      className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-25"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveSection(index, 1)}
                      disabled={index === sections.length - 1}
                      title="Turunkan"
                      className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-25"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <Toggle checked={section.enabled} onChange={() => toggleEnable(section.id)} label={`Tampilkan ${meta.label}`} />
                  <button
                    type="button"
                    onClick={() => setExpandedId(open ? null : section.id)}
                    className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                    aria-label={open ? 'Tutup' : 'Buka'}
                  >
                    <ChevronDown className={`h-5 w-5 transition-transform ${open ? 'rotate-180' : ''}`} />
                  </button>
                </div>
              </div>

              {open && (
                <div className="space-y-4 border-t border-slate-100 bg-slate-50/60 p-4">
                  {extra}
                  {fields.length === 0 ? (
                    extra ? null :
                    <p className="text-xs text-slate-500">Bagian ini tidak punya isian yang bisa diubah.</p>
                  ) : (
                    fields.map(([key, kind, value]) => (
                      <Field key={key} name={key} kind={kind} value={value} onChange={(v) => updateProp(section.id, key, v)} />
                    ))
                  )}
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

// ─── Isian ──────────────────────────────────────────────────────────────────

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <Switch
      checked={checked}
      onChange={onChange}
      aria-label={label}
      className={`${checked ? 'bg-primary' : 'bg-slate-300'} relative inline-flex h-6 w-10 shrink-0 items-center rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40`}
    >
      <span className={`${checked ? 'translate-x-5' : 'translate-x-1'} inline-block h-4 w-4 rounded-full bg-white shadow transition-transform`} />
    </Switch>
  )
}

function Field({ name, kind, value, onChange }: { name: string; kind: FieldKind; value: unknown; onChange: (v: unknown) => void }) {
  const label = fieldLabel(name)

  if (kind === 'boolean') {
    return (
      <label className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 bg-white px-3 py-2.5">
        <span className="text-sm text-slate-700">{label}</span>
        <Toggle checked={!!value} onChange={onChange} label={label} />
      </label>
    )
  }

  return (
    <div className="space-y-1.5">
      <span className="block text-xs font-semibold text-slate-600">{label}</span>
      <FieldControl name={name} kind={kind} value={value} onChange={onChange} />
    </div>
  )
}

function FieldControl({ name, kind, value, onChange }: { name: string; kind: FieldKind; value: unknown; onChange: (v: unknown) => void }) {
  switch (kind) {
    case 'textarea':
      return <textarea rows={3} value={String(value ?? '')} onChange={(e) => onChange(e.target.value)} className={`${inputClass} resize-y`} />
    case 'number':
      return (
        <input
          type="number"
          value={Number(value ?? 0)}
          step={/opacity/i.test(name) ? 0.1 : 1}
          onChange={(e) => onChange(Number(e.target.value))}
          className={`${inputClass} max-w-[8rem]`}
        />
      )
    case 'color':
      return (
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={/^#[0-9a-f]{6}$/i.test(String(value)) ? String(value) : '#000000'}
            onChange={(e) => onChange(e.target.value)}
            className="h-9 w-12 cursor-pointer rounded-lg border border-slate-200 bg-white p-1"
          />
          <input value={String(value ?? '')} onChange={(e) => onChange(e.target.value)} className={`${inputClass} max-w-[9rem] font-mono`} />
        </div>
      )
    case 'image':
      return <ImageField value={String(value ?? '')} onChange={onChange} />
    case 'imageList':
      return <ImageListField value={(value as string[]) ?? []} onChange={onChange} />
    case 'list':
      return <ListField name={name} value={(value as Record<string, unknown>[]) ?? []} onChange={onChange} />
    case 'url':
      return <input type="url" value={String(value ?? '')} onChange={(e) => onChange(e.target.value)} placeholder="https://…" className={inputClass} />
    default:
      return <input value={String(value ?? '')} onChange={(e) => onChange(e.target.value)} className={inputClass} />
  }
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

function ImageField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex items-start gap-3">
      <Thumb key={value} src={value} className="h-16 w-16 shrink-0" />
      <div className="min-w-0 flex-1 space-y-1">
        <input value={value} onChange={(e) => onChange(e.target.value)} placeholder="Tempel link foto (https://…)" className={inputClass} />
        {value && (
          <button type="button" onClick={() => onChange('')} className="text-xs font-medium text-slate-500 hover:text-red-600">
            Hapus foto
          </button>
        )}
      </div>
    </div>
  )
}

function ImageListField({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const [draft, setDraft] = useState('')
  const add = () => {
    const url = draft.trim()
    if (!url) return
    onChange([...value, url])
    setDraft('')
  }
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
      <div className="flex gap-2">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add() } }}
          placeholder="Tempel link foto lalu Tambah"
          className={inputClass}
        />
        <button
          type="button"
          onClick={add}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          <Plus className="h-4 w-4" /> Tambah
        </button>
      </div>
    </div>
  )
}

function ListField({ name, value, onChange }: { name: string; value: Record<string, unknown>[]; onChange: (v: Record<string, unknown>[]) => void }) {
  const keys = value[0] ? Object.keys(value[0]) : (LIST_SHAPES[name] ?? [])
  const itemLabel = name === 'accounts' ? 'Rekening' : name === 'episodes' ? 'Cerita' : 'Item'

  const update = (i: number, key: string, v: unknown) => onChange(value.map((item, j) => (j === i ? { ...item, [key]: v } : item)))
  const blank = () => Object.fromEntries(keys.map((k) => [k, typeof value[0]?.[k] === 'boolean' ? false : typeof value[0]?.[k] === 'number' ? 0 : '']))

  return (
    <div className="space-y-2">
      {value.map((item, i) => (
        <div key={i} className="space-y-3 rounded-lg border border-slate-200 bg-white p-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              {itemLabel} {i + 1}
            </span>
            <button
              type="button"
              onClick={() => onChange(value.filter((_, j) => j !== i))}
              className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-xs text-slate-400 hover:bg-red-50 hover:text-red-600"
            >
              <Trash2 className="h-3.5 w-3.5" /> Hapus
            </button>
          </div>
          {keys.map((k) => {
            const kind = fieldKind(k, item[k])
            if (kind === 'hidden' || kind === 'list') return null
            return <Field key={k} name={k} kind={kind} value={item[k]} onChange={(v) => update(i, k, v)} />
          })}
        </div>
      ))}
      {keys.length > 0 && (
        <button
          type="button"
          onClick={() => onChange([...value, blank()])}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-white py-2 text-sm font-medium text-slate-600 hover:border-primary hover:text-primary"
        >
          <Plus className="h-4 w-4" /> Tambah {itemLabel.toLowerCase()}
        </button>
      )}
    </div>
  )
}

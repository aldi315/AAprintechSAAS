'use client'
/** Pengaturan gaya untuk satu isian atau teks undangan. */
import { AlignCenter, AlignJustify, AlignLeft, AlignRight, Bold, Italic, RotateCcw, Underline, type LucideIcon } from 'lucide-react'
import type { TextInfo } from '@/lib/editor-preview'
import { TEXT_LIMITS, type TextStyle } from '@/lib/text-styles'
import { PREMIUM_FONTS, type PremiumFontKey } from '@/presentation/invitation/templates/premium/fonts'

const FONT_GROUPS: { label: string; fonts: [PremiumFontKey, string][] }[] = [
  {
    label: 'Tulisan tangan',
    fonts: [
      ['greatVibes', 'Great Vibes'], ['imperial', 'Imperial Script'], ['corinthia', 'Corinthia'], ['luxurious', 'Luxurious Script'],
      ['fleur', 'Fleur De Leah'], ['greyQo', 'Grey Qo'], ['kaushan', 'Kaushan Script'], ['niconne', 'Niconne'],
      ['dafoe', 'Mr Dafoe'], ['oleo', 'Oleo Script Swash'],
    ],
  },
  {
    label: 'Elegan (serif)',
    fonts: [
      ['playfair', 'Playfair Display'], ['cormorantGaramond', 'Cormorant Garamond'], ['cormorant', 'Cormorant'], ['cormorantUpright', 'Cormorant Upright'],
      ['cinzel', 'Cinzel'], ['lora', 'Lora'], ['bodoni', 'Bodoni Moda'], ['prata', 'Prata'], ['italiana', 'Italiana'],
      ['dmSerif', 'DM Serif Display'], ['abril', 'Abril Fatface'], ['elsie', 'Elsie'], ['elsieSwash', 'Elsie Swash Caps'],
      ['philosopher', 'Philosopher'], ['anticDidone', 'Antic Didone'], ['alegreya', 'Alegreya'], ['inriaSerif', 'Inria Serif'],
      ['messiri', 'El Messiri'], ['abhaya', 'Abhaya Libre'], ['poltawski', 'Poltawski Nowy'], ['oldStandard', 'Old Standard'],
      ['oranienbaum', 'Oranienbaum'], ['laila', 'Laila'], ['berkshire', 'Berkshire Swash'], ['chonburi', 'Chonburi'], ['times', 'Times New Roman'],
    ],
  },
  {
    label: 'Modern (sans)',
    fonts: [
      ['poppins', 'Poppins'], ['montserrat', 'Montserrat'], ['inter', 'Inter'], ['raleway', 'Raleway'], ['josefin', 'Josefin Sans'],
      ['jost', 'Jost'], ['nunito', 'Nunito'], ['nunitoSans', 'Nunito Sans'], ['tenorSans', 'Tenor Sans'], ['belleza', 'Belleza'],
      ['questrial', 'Questrial'], ['inriaSans', 'Inria Sans'], ['hind', 'Hind'], ['barlowSans', 'Barlow'], ['barlow', 'Barlow Condensed'],
      ['robotoCondensed', 'Roboto Condensed'], ['play', 'Play'], ['englebert', 'Englebert'], ['grandstander', 'Grandstander'],
    ],
  },
]

const ALIGNS: [NonNullable<TextStyle['align']>, string, LucideIcon][] = [
  ['left', 'Rata kiri', AlignLeft], ['center', 'Rata tengah', AlignCenter], ['right', 'Rata kanan', AlignRight], ['justify', 'Rata kiri-kanan', AlignJustify],
]

const inputClass = 'w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500'

interface Props {
  info: TextInfo
  style: TextStyle
  /** Hanya yang diubah; null = kembali ke bawaan */
  onChange: (change: TextStyle | null) => void
}

export function TextStylePanel({ info, style, onChange }: Props) {
  const set = onChange

  const toggle = (key: 'bold' | 'italic' | 'underline', label: string, Icon: LucideIcon) => {
    const on = style[key] ?? info[key]
    return <IconButton label={label} icon={Icon} on={on} onClick={() => set({ [key]: !on })} />
  }

  return (
    <div role="group" aria-label={`Gaya teks ${info.text}`} className="rounded-lg bg-indigo-50 p-3 space-y-4">
      <label className="block space-y-1.5">
        <span className="text-xs font-medium text-slate-600">Font</span>
        <select
          value={style.font ?? ''}
          onChange={(e) => set({ font: e.target.value || undefined })}
          className={inputClass}
          style={{ fontFamily: PREMIUM_FONTS[style.font as PremiumFontKey] }}
        >
          <option value="">Bawaan template</option>
          {FONT_GROUPS.map((group) => (
            <optgroup key={group.label} label={group.label}>
              {group.fonts.map(([key, label]) => (
                <option key={key} value={key} style={{ fontFamily: PREMIUM_FONTS[key] }}>{label}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>

      <div className="space-y-1.5">
        <span className="text-xs font-medium text-slate-600">Warna</span>
        <div className="flex items-center gap-2">
          <input
            type="color"
            aria-label="Pilih warna"
            value={/^#[0-9a-f]{6}$/i.test(style.color ?? '') ? style.color : info.color}
            onChange={(e) => set({ color: e.target.value })}
            className="w-10 h-9 rounded cursor-pointer border border-slate-300 bg-white"
          />
          <input
            type="text"
            aria-label="Kode warna"
            value={style.color ?? info.color}
            onChange={(e) => set({ color: e.target.value.trim() })}
            placeholder="#aabbcc"
            className={`${inputClass} flex-1`}
          />
        </div>
      </div>

      <NumberField label="Ukuran (px)" step={1} limits={TEXT_LIMITS.size} value={style.size ?? info.size} onChange={(size) => set({ size })} />

      <div className="flex flex-wrap gap-3">
        <div className="flex gap-1" role="group" aria-label="Tebal dan miring">
          {toggle('bold', 'Tebal', Bold)}
          {toggle('italic', 'Miring', Italic)}
          {toggle('underline', 'Garis bawah', Underline)}
        </div>
        <div className="flex gap-1" role="group" aria-label="Perataan">
          {ALIGNS.map(([align, label, Icon]) => (
            <IconButton key={align} label={label} icon={Icon} on={(style.align ?? info.align) === align} onClick={() => set({ align })} />
          ))}
        </div>
      </div>

      <label className="block space-y-1.5">
        <span className="text-xs font-medium text-slate-600">Huruf besar/kecil</span>
        <select value={style.transform ?? info.transform} onChange={(e) => set({ transform: e.target.value as TextStyle['transform'] })} className={inputClass}>
          <option value="none">Sesuai ketikan</option>
          <option value="uppercase">SEMUA BESAR</option>
          <option value="lowercase">semua kecil</option>
          <option value="capitalize">Awal Kata Besar</option>
        </select>
      </label>

      <div className="grid grid-cols-2 gap-3">
        <NumberField label="Jarak huruf (px)" step={0.5} limits={TEXT_LIMITS.spacing} value={style.spacing ?? info.spacing} onChange={(spacing) => set({ spacing })} />
        <NumberField label="Jarak baris" step={0.1} limits={TEXT_LIMITS.lineHeight} value={style.lineHeight ?? info.lineHeight} onChange={(lineHeight) => set({ lineHeight })} />
      </div>

      <button
        type="button"
        onClick={() => onChange(null)}
        disabled={!Object.values(style).some((v) => v !== undefined)}
        className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
      >
        <RotateCcw className="w-4 h-4" /> Kembalikan ke bawaan
      </button>
    </div>
  )
}

function IconButton({ label, icon: Icon, on, onClick }: { label: string; icon: LucideIcon; on: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={on}
      title={label}
      className={`p-2 rounded-md border transition-colors ${on ? 'border-indigo-500 bg-indigo-600 text-white' : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'}`}
    >
      <Icon className="w-4 h-4" />
    </button>
  )
}

function NumberField({ label, value, step, limits, onChange }: {
  label: string
  value: number
  step: number
  limits: { min: number; max: number }
  onChange: (value: number) => void
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-medium text-slate-600">{label}</span>
      <input
        type="number"
        value={value}
        step={step}
        min={limits.min}
        max={limits.max}
        onChange={(e) => { if (e.target.value !== '') onChange(Number(e.target.value)) }}
        // Selagi mengetik, angka sementara boleh di luar batas
        onBlur={() => {
          const clamped = Math.min(limits.max, Math.max(limits.min, value))
          if (clamped !== value) onChange(clamped)
        }}
        className={inputClass}
      />
    </label>
  )
}

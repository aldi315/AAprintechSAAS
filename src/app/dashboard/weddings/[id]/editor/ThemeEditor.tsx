'use client'
/**
 * ThemeEditor — warna & font undangan.
 */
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
  theme: ThemeData
  onChange: (theme: ThemeData) => void
}

const COLORS: { field: keyof ThemeData; label: string; hint: string }[] = [
  { field: 'primaryColor', label: 'Utama', hint: 'Judul & elemen utama' },
  { field: 'secondaryColor', label: 'Sekunder', hint: 'Tombol & bingkai' },
  { field: 'accentColor', label: 'Aksen', hint: 'Hiasan & sorotan' },
  { field: 'backgroundColor', label: 'Latar', hint: 'Warna dasar halaman' },
  { field: 'textColor', label: 'Teks', hint: 'Isi tulisan' },
]

const FONTS: { value: string; label: string; family: string }[] = [
  { value: 'playfair', label: 'Playfair Display', family: '"Playfair Display", Georgia, serif' },
  { value: 'cormorant', label: 'Cormorant Garamond', family: '"Cormorant Garamond", Georgia, serif' },
  { value: 'great-vibes', label: 'Great Vibes', family: '"Great Vibes", cursive' },
  { value: 'lato', label: 'Lato', family: 'Lato, Arial, sans-serif' },
  { value: 'inter', label: 'Inter', family: 'Inter, Arial, sans-serif' },
]

const FONT_FIELDS: { field: keyof ThemeData; label: string; sample: string }[] = [
  { field: 'fontHeading', label: 'Judul', sample: 'Undangan Pernikahan' },
  { field: 'fontScript', label: 'Nama', sample: 'Andi & Sinta' },
  { field: 'fontBody', label: 'Isi teks', sample: 'Dengan penuh sukacita kami mengundang Anda.' },
]

const isHex = (v: string) => /^#[0-9a-f]{6}$/i.test(v)

export function ThemeEditor({ theme, onChange }: Props) {
  const set = (key: keyof ThemeData, value: string) => onChange({ ...theme, [key]: value })

  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-800">Warna</h3>
          <p className="text-xs text-slate-500">Klik kotak warna untuk memilih.</p>
        </div>

        {/* Pratinjau palet */}
        <div className="flex h-10 overflow-hidden rounded-lg border border-slate-200">
          {COLORS.map((c) => (
            <span key={c.field} className="flex-1" style={{ background: isHex(theme[c.field]) ? theme[c.field] : '#fff' }} title={c.label} />
          ))}
        </div>

        <ul className="space-y-2">
          {COLORS.map((c) => (
            <li key={c.field} className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-2">
              <label className="relative h-10 w-10 shrink-0 cursor-pointer overflow-hidden rounded-lg border border-slate-200 shadow-inner" style={{ background: isHex(theme[c.field]) ? theme[c.field] : '#fff' }}>
                <input
                  type="color"
                  value={isHex(theme[c.field]) ? theme[c.field] : '#000000'}
                  onChange={(e) => set(c.field, e.target.value)}
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                  aria-label={`Warna ${c.label}`}
                />
              </label>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-slate-800">{c.label}</span>
                <span className="block truncate text-xs text-slate-500">{c.hint}</span>
              </span>
              <input
                value={theme[c.field] ?? ''}
                onChange={(e) => set(c.field, e.target.value)}
                className="w-24 rounded-md border border-slate-200 px-2 py-1.5 font-mono text-xs uppercase text-slate-700 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-800">Huruf</h3>
          <p className="text-xs text-slate-500">Pilih jenis huruf untuk tiap bagian teks.</p>
        </div>
        {FONT_FIELDS.map((f) => {
          const current = FONTS.find((x) => x.value === theme[f.field])
          return (
            <div key={f.field} className="space-y-1.5 rounded-lg border border-slate-200 bg-white p-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold text-slate-600">{f.label}</span>
                <select
                  value={theme[f.field] ?? ''}
                  onChange={(e) => set(f.field, e.target.value)}
                  className="rounded-md border border-slate-200 bg-white px-2 py-1 text-sm text-slate-700 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                >
                  {!current && <option value={theme[f.field] ?? ''}>{theme[f.field] || '—'}</option>}
                  {FONTS.map((x) => (
                    <option key={x.value} value={x.value}>{x.label}</option>
                  ))}
                </select>
              </div>
              <p className="truncate text-lg text-slate-800" style={{ fontFamily: current?.family }}>
                {f.sample}
              </p>
            </div>
          )
        })}
      </section>
    </div>
  )
}

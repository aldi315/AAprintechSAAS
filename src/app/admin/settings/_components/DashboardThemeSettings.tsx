'use client'
import { useEffect, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Check, Loader2, Paintbrush, RotateCcw } from 'lucide-react'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useAlert } from '@/presentation/components/ui/AlertProvider'
import {
  ACCENT_PRESETS,
  DEFAULT_THEME,
  normalizeHex,
  themeCss,
  type DashboardTheme,
  type SidebarStyle,
} from '@/lib/dashboard-theme.shared'
import { cn } from '@/lib/utils'
import { resetDashboardThemeAction, updateDashboardThemeAction } from '../_actions/theme.actions'

const SIDEBAR_OPTIONS: { value: SidebarStyle; label: string; hint: string }[] = [
  { value: 'dark', label: 'Gelap', hint: 'Sidebar berwarna gelap, kontras dengan konten.' },
  { value: 'light', label: 'Terang', hint: 'Sidebar putih menyatu dengan bilah atas.' },
]

/** Ilustrasi mini tata letak untuk pilihan gaya sidebar */
function LayoutThumb({ style, accent }: { style: SidebarStyle; accent: string }) {
  const side = style === 'dark' ? 'bg-zinc-800' : 'bg-white ring-1 ring-zinc-200'
  const line = style === 'dark' ? 'bg-white/25' : 'bg-zinc-200'
  return (
    <div className="flex h-16 w-full overflow-hidden rounded-lg bg-zinc-100 ring-1 ring-zinc-200">
      <div className={cn('flex w-1/4 flex-col gap-1 p-1.5', side)}>
        <span className="h-1.5 w-3/4 rounded-full" style={{ backgroundColor: accent }} />
        <span className={cn('h-1 w-full rounded-full', line)} />
        <span className={cn('h-1 w-2/3 rounded-full', line)} />
        <span className={cn('h-1 w-3/4 rounded-full', line)} />
      </div>
      <div className="flex flex-1 flex-col">
        <div className="h-3 bg-white ring-1 ring-zinc-200" />
        <div className="grid flex-1 grid-cols-3 gap-1 p-1.5">
          <span className="rounded bg-white" />
          <span className="rounded bg-white" />
          <span className="rounded" style={{ backgroundColor: accent, opacity: 0.35 }} />
        </div>
      </div>
    </div>
  )
}

export function DashboardThemeSettings({ current }: { current: DashboardTheme }) {
  const router = useRouter()
  const { showAlert } = useAlert()
  const [draft, setDraft] = useState<DashboardTheme>(current)
  const [hexInput, setHexInput] = useState(current.accent)
  const [isPending, startTransition] = useTransition()

  const dirty = draft.accent !== current.accent || draft.sidebar !== current.sidebar
  const isDefault = current.accent === DEFAULT_THEME.accent && current.sidebar === DEFAULT_THEME.sidebar

  const setAccent = (hex: string) => {
    setHexInput(hex)
    const valid = normalizeHex(hex)
    if (valid) setDraft((d) => ({ ...d, accent: valid }))
  }

  const save = () =>
    startTransition(async () => {
      const res = await updateDashboardThemeAction(draft)
      if (!res.success) {
        showAlert('Gagal', res.error ?? 'Tema gagal disimpan.', 'error')
        return
      }
      showAlert('Tersimpan', 'Warna dashboard baru sudah dipakai untuk semua pengguna.', 'success')
      router.refresh()
    })

  const reset = () =>
    startTransition(async () => {
      const res = await resetDashboardThemeAction()
      if (!res.success) {
        showAlert('Gagal', res.error ?? 'Tema gagal dikembalikan.', 'error')
        return
      }
      setDraft(DEFAULT_THEME)
      setHexInput(DEFAULT_THEME.accent)
      showAlert('Dikembalikan', 'Dashboard kembali memakai warna bawaan.', 'success')
      router.refresh()
    })

  const hexValid = normalizeHex(hexInput) !== null

  // Selama pratinjau, matikan tag tema dari layout agar warna lama tidak ikut terpakai
  // (penting saat kembali ke warna bawaan, yang tidak menimpa token apa pun).
  useEffect(() => {
    if (!dirty) return
    const sheets = [...document.querySelectorAll<HTMLStyleElement>('style[data-bo-theme]')]
      .map((el) => el.sheet)
      .filter((sh): sh is CSSStyleSheet => !!sh)
    sheets.forEach((sh) => (sh.disabled = true))
    return () => sheets.forEach((sh) => (sh.disabled = false))
  }, [dirty, draft])

  return (
    <Card>
      {/* Pratinjau langsung sebelum disimpan */}
      {dirty && <style data-bo-preview="">{themeCss(draft)}</style>}

      <CardHeader className="flex flex-row items-center gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
          <Paintbrush className="size-5" />
        </div>
        <div>
          <CardTitle className="text-base">Warna dashboard</CardTitle>
          <CardDescription className="text-xs">
            Berlaku di dashboard admin, reseller, dan pelanggan. Pilihan langsung terlihat sebagai pratinjau.
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        <div>
          <p className="mb-3 text-sm font-medium text-foreground">Warna aksen</p>
          <div className="flex flex-wrap gap-2.5" role="radiogroup" aria-label="Warna aksen">
            {ACCENT_PRESETS.map((p) => {
              const on = draft.accent === p.hex
              return (
                <button
                  key={p.hex}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  aria-label={p.name}
                  title={p.name}
                  onClick={() => setAccent(p.hex)}
                  className={cn(
                    'relative flex size-10 items-center justify-center rounded-xl transition-transform hover:scale-105',
                    on && 'ring-2 ring-foreground ring-offset-2 ring-offset-card',
                  )}
                  style={{ backgroundColor: p.hex }}
                >
                  {on && <Check className="size-4 text-white mix-blend-difference" />}
                </button>
              )
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <label className="relative flex size-10 cursor-pointer items-center justify-center overflow-hidden rounded-xl ring-1 ring-border" title="Pilih warna sendiri">
              <span className="absolute inset-0" style={{ backgroundColor: draft.accent }} />
              <input
                type="color"
                value={draft.accent.toLowerCase()}
                onChange={(e) => setAccent(e.target.value)}
                className="absolute inset-0 size-full cursor-pointer opacity-0"
                aria-label="Pilih warna sendiri"
              />
            </label>
            <div>
              <input
                value={hexInput}
                onChange={(e) => setAccent(e.target.value)}
                spellCheck={false}
                maxLength={7}
                aria-label="Kode warna hex"
                aria-invalid={!hexValid}
                className={cn(
                  'h-10 w-32 rounded-lg border bg-card px-3 font-mono text-sm uppercase outline-none focus:ring-2 focus:ring-ring/40',
                  hexValid ? 'border-input' : 'border-red-500',
                )}
              />
              {!hexValid && <p className="mt-1 text-xs text-red-600">Format: #RRGGBB</p>}
            </div>
            <p className="text-xs text-muted-foreground">Atau masukkan kode warna brand Anda.</p>
          </div>
        </div>

        <div>
          <p className="mb-3 text-sm font-medium text-foreground">Gaya sidebar</p>
          <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Gaya sidebar">
            {SIDEBAR_OPTIONS.map((o) => {
              const on = draft.sidebar === o.value
              return (
                <button
                  key={o.value}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setDraft((d) => ({ ...d, sidebar: o.value }))}
                  className={cn(
                    'rounded-xl border p-3 text-left transition-colors',
                    on ? 'border-primary bg-accent/50 ring-1 ring-primary' : 'border-border hover:bg-muted',
                  )}
                >
                  <LayoutThumb style={o.value} accent={draft.accent} />
                  <p className="mt-2.5 flex items-center gap-1.5 text-sm font-semibold text-foreground">
                    {on && <Check className="size-4 text-(--bo-link)" />}
                    {o.label}
                  </p>
                  <p className="text-xs text-muted-foreground">{o.hint}</p>
                </button>
              )
            })}
          </div>
        </div>
      </CardContent>

      <CardFooter className="flex flex-wrap justify-end gap-2 border-t">
        {dirty && (
          <Button
            type="button"
            variant="ghost"
            onClick={() => { setDraft(current); setHexInput(current.accent) }}
            disabled={isPending}
          >
            Batal
          </Button>
        )}
        {!isDefault && (
          <Button type="button" variant="outline" onClick={reset} disabled={isPending}>
            <RotateCcw />
            Kembalikan bawaan
          </Button>
        )}
        <Button type="button" onClick={save} disabled={!dirty || !hexValid || isPending}>
          {isPending ? <Loader2 className="animate-spin" /> : <Check />}
          Simpan warna
        </Button>
      </CardFooter>
    </Card>
  )
}

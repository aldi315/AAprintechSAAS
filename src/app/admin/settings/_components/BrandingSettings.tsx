'use client'
import { useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { ImageIcon, Loader2, RotateCcw, Upload } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useAlert } from '@/presentation/components/ui/AlertProvider'
import { useBranding } from '@/presentation/components/BrandingProvider'
import { DEFAULT_BRANDING } from '@/lib/branding.shared'
import { resetBrandingAction, updateBrandingAction } from '../_actions/branding.actions'

type Kind = 'logo' | 'favicon'

const ITEMS: { kind: Kind; title: string; hint: string; accept: string }[] = [
  {
    kind: 'logo',
    title: 'Logo',
    hint: 'Tampil di navbar, footer, halaman login, dan sidebar dashboard. PNG, JPG, WebP, atau SVG, maks. 2 MB. Gunakan latar transparan.',
    accept: 'image/png,image/jpeg,image/webp,image/svg+xml',
  },
  {
    kind: 'favicon',
    title: 'Favicon',
    hint: 'Ikon kecil di tab browser. ICO, PNG, atau SVG persegi, minimal 48×48 px, maks. 2 MB.',
    accept: 'image/x-icon,image/vnd.microsoft.icon,image/png,image/svg+xml,.ico',
  },
]

function BrandingItem({ kind, title, hint, accept, currentUrl }: (typeof ITEMS)[number] & { currentUrl: string }) {
  const router = useRouter()
  const { showAlert } = useAlert()
  const inputRef = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [isPending, startTransition] = useTransition()
  const isDefault = currentUrl === DEFAULT_BRANDING[kind === 'logo' ? 'logoUrl' : 'faviconUrl']
  const shown = preview ?? currentUrl

  const pick = (f: File | null) => {
    setFile(f)
    setPreview(f ? URL.createObjectURL(f) : null)
  }

  const save = () => {
    if (!file) return
    const fd = new FormData()
    fd.append('file', file)
    startTransition(async () => {
      const res = await updateBrandingAction(kind, fd)
      if (!res.success) {
        showAlert('Gagal', res.error ?? `${title} gagal disimpan.`, 'error')
        return
      }
      showAlert('Tersimpan', `${title} baru sudah dipakai di seluruh situs.`, 'success')
      pick(null)
      if (inputRef.current) inputRef.current.value = ''
      router.refresh()
    })
  }

  const reset = () => {
    startTransition(async () => {
      await resetBrandingAction(kind)
      showAlert('Dikembalikan', `${title} kembali ke bawaan AA Printech.`, 'success')
      pick(null)
      router.refresh()
    })
  }

  return (
    <div className="grid gap-4 sm:grid-cols-[180px_1fr] sm:items-start">
      {/* Pratinjau di latar gelap (sidebar) dan terang (navbar) */}
      <div className="overflow-hidden rounded-lg border border-border">
        <div className="flex h-16 items-center justify-center bg-sidebar px-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={shown} alt={`Pratinjau ${title.toLowerCase()} di latar gelap`} className={kind === 'logo' ? 'max-h-7 max-w-full' : 'h-8 w-8'} />
        </div>
        <div className="flex h-16 items-center justify-center bg-[#FFF7DB] px-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={shown} alt={`Pratinjau ${title.toLowerCase()} di latar terang`} className={kind === 'logo' ? 'max-h-7 max-w-full' : 'h-8 w-8'} />
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <p className="font-medium text-foreground">{title}</p>
          <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{hint}</p>
        </div>
        <input
          ref={inputRef}
          id={`branding-${kind}`}
          type="file"
          accept={accept}
          onChange={(e) => pick(e.target.files?.[0] ?? null)}
          className="block w-full text-sm text-muted-foreground file:mr-3 file:rounded-md file:border file:border-border file:bg-card file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-foreground hover:file:bg-muted"
        />
        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={save} disabled={!file || isPending}>
            {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
            Simpan {title.toLowerCase()}
          </Button>
          {!isDefault && (
            <Button type="button" variant="outline" onClick={reset} disabled={isPending}>
              <RotateCcw className="mr-2 h-4 w-4" />
              Kembalikan bawaan
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

export function BrandingSettings() {
  const branding = useBranding()
  return (
    <Card>
      <CardHeader className="flex flex-row items-center gap-3">
        <div className="rounded-lg bg-accent p-2">
          <ImageIcon className="h-5 w-5 text-accent-foreground" />
        </div>
        <div className="space-y-1">
          <CardTitle className="text-base">Logo & Favicon</CardTitle>
          <CardDescription className="text-xs">Ganti identitas visual situs. Perubahan langsung berlaku di semua halaman.</CardDescription>
        </div>
      </CardHeader>
      <CardContent className="space-y-8">
        {ITEMS.map((item) => (
          <BrandingItem
            key={item.kind}
            {...item}
            currentUrl={item.kind === 'logo' ? branding.logoUrl : branding.faviconUrl}
          />
        ))}
      </CardContent>
    </Card>
  )
}

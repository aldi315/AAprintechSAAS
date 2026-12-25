'use client'
import { useEffect, useMemo, useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { checkSlugAction, updateResellerSettingsAction, uploadStoreLogoAction, type SlugCheck } from '../settings/_actions/settings.actions'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { AlertTriangle, Check, Copy, ExternalLink, LayoutGrid, Loader2, Trash2, Upload, X } from 'lucide-react'
import { storeSettingsOf, withPrices, type StoreLayout } from '@/lib/reseller-store'
import { LayoutPicker } from './LayoutPicker'
import { StorePreview } from './StorePreview'
import type { PublicTemplate } from '@/application/queries/catalog.queries'

interface Props {
  tenant: { id: string; businessName: string; slug: string; settings: unknown } | null
  /** Domain utama, mis. undangan.aaprintech.com — alamat katalog = <rootDomain>/<slug> */
  rootDomain: string
  /** Template untuk pratinjau Homepage Katalog */
  templates: PublicTemplate[]
  /** Nomor WhatsApp sudah diisi, jadi katalog menampilkan tombol Pesan */
  canOrder: boolean
  /** Kelas font (variabel next/font) untuk pratinjau */
  fontClassName: string
}

/** Ketikan bebas → slug: huruf kecil, spasi jadi tanda hubung, karakter lain dibuang */
const toSlug = (v: string) =>
  v.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '').replace(/-{2,}/g, '-').slice(0, 60)

export function SettingsForm({ tenant, rootDomain, templates, canOrder, fontClassName }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const store = storeSettingsOf(tenant?.settings)
  const [color, setColor] = useState(store.primaryColor)
  const [logo, setLogo] = useState(store.logoUrl)
  const [layout, setLayout] = useState<StoreLayout>(store.layout)
  const [showPrices, setShowPrices] = useState(store.showPrices)
  const shownTemplates = useMemo(() => withPrices(templates, showPrices), [templates, showPrices])
  const [name, setName] = useState(tenant?.businessName ?? '')
  const [tagline, setTagline] = useState(store.tagline)
  const [slug, setSlug] = useState(tenant?.slug ?? '')
  const [slugCheck, setSlugCheck] = useState<(SlugCheck & { slug: string }) | null>(null)
  const savedSlug = tenant?.slug ?? ''
  const slugChanged = slug !== savedSlug
  const [copied, setCopied] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  // Cek ketersediaan slug 400 ms setelah berhenti mengetik
  useEffect(() => {
    if (!slugChanged) return
    const t = setTimeout(async () => {
      const result = await checkSlugAction(slug)
      setSlugCheck({ ...result, slug })
    }, 400)
    return () => clearTimeout(t)
  }, [slug, slugChanged])
  const slugStatus = slugChanged && slugCheck?.slug === slug ? slugCheck : null

  if (!tenant) return <p className="text-sm text-muted-foreground">Tenant tidak ditemukan.</p>

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    setSuccess(false)
    const formData = new FormData(e.currentTarget)

    startTransition(async () => {
      const result = await updateResellerSettingsAction(formData)
      if (result.success) {
        setSuccess(true)
        router.refresh()
        setTimeout(() => setSuccess(false), 3000)
      } else {
        setError(result.error ?? 'Gagal menyimpan.')
      }
    })
  }

  const uploadLogo = async (file: File | undefined) => {
    if (!file) return
    setError('')
    setUploading(true)
    const fd = new FormData()
    fd.append('file', file)
    const result = await uploadStoreLogoAction(fd)
    setUploading(false)
    if (fileRef.current) fileRef.current.value = ''
    if (result.success && result.url) setLogo(result.url)
    else setError(result.error ?? 'Gagal mengunggah logo.')
  }

  const copy = async () => {
    await navigator.clipboard.writeText(`https://${rootDomain}/${savedSlug}`)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,34rem)_minmax(0,1fr)]">
      <div className="space-y-6">
      <Card>
        <CardContent className="space-y-5 pt-6">
          <h2 className="font-semibold text-foreground">Profil bisnis</h2>
          <div className="space-y-2">
            <Label htmlFor="businessName">Nama Bisnis</Label>
            <Input id="businessName" name="businessName" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>

          <div className="space-y-2">
            <Label htmlFor="slug">Slug</Label>
            <div className="flex items-center rounded-md border border-input bg-transparent focus-within:ring-2 focus-within:ring-ring/30">
              <span className="shrink-0 pl-3 text-sm text-muted-foreground">{rootDomain}/</span>
              <input
                id="slug"
                name="slug"
                value={slug}
                onChange={(e) => setSlug(toSlug(e.target.value))}
                required
                minLength={3}
                maxLength={60}
                autoComplete="off"
                spellCheck={false}
                className="min-w-0 flex-1 bg-transparent py-2 pl-0.5 pr-3 text-sm outline-none"
                aria-describedby="slug-hint"
              />
            </div>
            <div id="slug-hint" className="space-y-1 text-xs">
              {slugChanged && !slugStatus && <p className="flex items-center gap-1 text-muted-foreground"><Loader2 className="h-3 w-3 animate-spin" /> Mengecek slug…</p>}
              {slugStatus && (
                <p className={`flex items-center gap-1 ${slugStatus.ok ? 'text-emerald-700 dark:text-emerald-400' : 'text-destructive'}`}>
                  {slugStatus.ok ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />} {slugStatus.message}
                </p>
              )}
              {slugChanged ? (
                <p className="flex items-start gap-1 text-amber-700 dark:text-amber-400">
                  <AlertTriangle className="mt-px h-3.5 w-3.5 shrink-0" />
                  Setelah disimpan, alamat lama {rootDomain}/{savedSlug} tidak bisa dibuka lagi.
                </p>
              ) : (
                <p className="text-muted-foreground">Dipakai sebagai alamat Homepage Katalog. Huruf kecil, angka, dan tanda hubung.</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-5 pt-6">
          <div>
            <h2 className="flex items-center gap-2 font-semibold text-foreground">
              <LayoutGrid className="h-4 w-4" /> Homepage Katalog
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Halaman katalog template undangan dengan nama, logo, dan warna bisnis Anda. Harganya mengikuti harga jual Anda di menu Template.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-lg bg-muted px-3 py-2">
            <span className="min-w-0 flex-1 truncate font-mono text-sm text-foreground">{rootDomain}/{savedSlug}</span>
            <button type="button" onClick={copy} className="rounded p-1.5 text-muted-foreground hover:bg-background hover:text-foreground" title="Salin link">
              {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
            </button>
            <a href={`/${savedSlug}`} target="_blank" rel="noopener noreferrer" className="rounded p-1.5 text-muted-foreground hover:bg-background hover:text-foreground" title="Buka Homepage Katalog">
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>

          <div className="space-y-2">
            <Label>Desain</Label>
            <LayoutPicker value={layout} onChange={setLayout} color={color} slug={savedSlug} />
            <input type="hidden" name="layout" value={layout} />
          </div>

          <div className="flex items-center justify-between gap-4 rounded-lg border border-border px-3 py-3">
            <div>
              <Label htmlFor="showPrices">Tampilkan harga di katalog</Label>
              <p className="mt-1 text-xs text-muted-foreground">
                {showPrices ? 'Pengunjung melihat harga jual setiap template.' : 'Harga disembunyikan dari pengunjung. Pelanggan yang masuk tetap melihat harganya saat membuat undangan.'}
              </p>
            </div>
            <Switch id="showPrices" checked={showPrices} onCheckedChange={setShowPrices} />
            <input type="hidden" name="showPrices" value={String(showPrices)} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="tagline">Deskripsi singkat</Label>
            <Input id="tagline" name="tagline" value={tagline} onChange={(e) => setTagline(e.target.value)} maxLength={160} placeholder="Undangan digital elegan untuk momen spesial Anda" />
          </div>

          <div className="space-y-2">
            <Label>Logo <span className="font-normal text-muted-foreground">(opsional)</span></Label>
            <div className="flex items-center gap-4">
              <span className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-white">
                {logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={logo} alt="Logo" className="h-full w-full object-contain p-1" />
                ) : (
                  <span className="text-xl font-bold" style={{ color }}>{name.trim().charAt(0).toUpperCase() || '?'}</span>
                )}
              </span>
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()} disabled={uploading}>
                  {uploading ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Upload className="mr-1.5 h-4 w-4" />}
                  {logo ? 'Ganti logo' : 'Unggah logo'}
                </Button>
                {logo && (
                  <Button type="button" variant="ghost" size="sm" onClick={() => setLogo('')} disabled={uploading} className="text-destructive hover:text-destructive">
                    <Trash2 className="mr-1.5 h-4 w-4" /> Hapus
                  </Button>
                )}
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                className="hidden"
                onChange={(e) => uploadLogo(e.target.files?.[0])}
              />
              <input type="hidden" name="logoUrl" value={logo} />
            </div>
            <p className="text-xs text-muted-foreground">PNG, JPG, WEBP, atau GIF, maksimal 2MB. Logo tersimpan setelah klik Simpan.</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="primaryColor">Warna</Label>
            <div className="flex items-center gap-3">
              <input
                id="primaryColor"
                type="color"
                name="primaryColor"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="h-10 w-14 cursor-pointer rounded-lg border bg-white p-1"
              />
              <span className="font-mono text-sm text-muted-foreground">{color.toUpperCase()}</span>
              <span className="ml-auto rounded-full px-4 py-1.5 text-sm font-semibold text-white" style={{ background: color }}>
                Contoh tombol
              </span>
            </div>
          </div>

        </CardContent>
      </Card>

      {error && <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-sm text-destructive">{error}</div>}
      {success && <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-600">Pengaturan berhasil disimpan ✓</div>}

      <Button type="submit" disabled={isPending || uploading || (slugChanged && slugStatus?.ok === false)}>
        {isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
        Simpan
      </Button>
      </div>

      <div className="xl:sticky xl:top-20">
        <StorePreview
          businessName={name.trim() || tenant.businessName}
          tagline={tagline}
          logoUrl={logo}
          color={color}
          layout={layout}
          templates={shownTemplates}
          orderPath={canOrder ? `/${savedSlug}/form` : ''}
          fontClassName={fontClassName}
        />
      </div>
    </form>
  )
}

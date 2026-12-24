'use client'
/**
 * Wizard Buat Undangan (pelanggan & reseller), langkah 1–3 dari:
 * Data undangan → Template → Fitur → Desain → Bayar & terbit.
 * Undangan baru disimpan setelah fitur dipilih, lalu lanjut ke editor desain.
 */
import { useMemo, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ArrowRight, ImageOff } from 'lucide-react'
import { createWeddingAction } from '../_actions/wedding.actions'
import { Input, Select } from '@/presentation/dashboard/components/ui/Input'
import { Button } from '@/presentation/dashboard/components/ui/Button'
import { Card } from '@/presentation/dashboard/components/ui/Card'
import { baseSlug } from '@/lib/wedding-meta'
import { EVENT_KINDS, eventKindOf, type EventKind } from '@/lib/event-kinds'
import { SlugField } from './SlugField'
import { TemplatePicker, type TemplateOption } from './TemplatePicker'
import { WizardSteps } from '../_components/WizardSteps'
import { FeaturePicker } from '../_components/FeaturePicker'
import { FEATURES, formatPrice, type FeatureKey, type FeaturePrices } from '@/lib/features.shared'

interface Props {
  templates: (TemplateOption & { price: number })[]
  featurePrices: FeaturePrices
  /** Hanya untuk reseller */
  featureCommissions?: FeaturePrices
  /** Diisi untuk reseller: undangan wajib dibuat untuk salah satu pelanggannya */
  customers?: { id: string; name: string; email: string }[]
  /** Template yang sudah dipilih dari halaman Template (?template=<id>) */
  initialTemplateId?: string
}

export function CreateWeddingForm({ templates, featurePrices, featureCommissions, customers, initialTemplateId }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState('')
  const [step, setStep] = useState<1 | 2 | 3>(1)

  const initialTemplate = templates.find((t) => t.id === initialTemplateId)
  const [templateId, setTemplateId] = useState(initialTemplate?.id ?? '')
  const [kindKey, setKindKey] = useState<EventKind>(eventKindOf(initialTemplate?.name).key)
  const kind = EVENT_KINDS[kindKey]

  const [features, setFeatures] = useState<FeatureKey[]>([])
  const [customerId, setCustomerId] = useState('')
  const [groomName, setGroomName] = useState('')
  const [brideName, setBrideName] = useState('')
  const [slug, setSlug] = useState('')
  // Slug mengikuti nama sampai pengguna mengubahnya sendiri
  const [slugTouched, setSlugTouched] = useState(false)
  const [showAllKinds, setShowAllKinds] = useState(false)

  const secondName = kind.single ? '' : brideName
  const autoSlug = (groom: string, bride: string) => {
    if (!slugTouched) setSlug(baseSlug(groom, bride))
  }

  const pickKind = (key: EventKind) => {
    setKindKey(key)
    autoSlug(groomName, EVENT_KINDS[key].single ? '' : brideName)
    // Template yang sudah dipilih tapi untuk jenis acara lain dilepas
    const current = templates.find((t) => t.id === templateId)
    if (current && eventKindOf(current.name).key !== key) setTemplateId('')
  }

  // Template sesuai jenis acara (bisa dibuka semua)
  const kindTemplates = useMemo(
    () => templates.filter((t) => eventKindOf(t.name).key === kindKey),
    [templates, kindKey],
  )
  const shownTemplates = showAllKinds || kindTemplates.length === 0 ? templates : kindTemplates

  const pickTemplate = (id: string) => {
    setTemplateId(id)
    const next = eventKindOf(templates.find((t) => t.id === id)?.name)
    if (next.key !== kindKey) {
      setKindKey(next.key)
      autoSlug(groomName, next.single ? '' : brideName)
    }
  }

  const selected = templates.find((t) => t.id === templateId)

  const total = (selected?.price ?? 0) + features.reduce((sum, key) => sum + featurePrices[key], 0)

  const goStep = (next: 1 | 2 | 3) => {
    setError('')
    setStep(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const create = () => {
    setError('')
    if (!templateId) {
      setError('Pilih template terlebih dahulu.')
      return
    }
    const fd = new FormData()
    fd.set('groomName', groomName)
    fd.set('brideName', secondName)
    fd.set('slug', (slug || baseSlug(groomName, secondName)).replace(/^-+|-+$/g, ''))
    fd.set('templateId', templateId)
    fd.set('timezone', 'Asia/Jakarta')
    features.forEach((key) => fd.append('features', key))
    if (customers) fd.set('customerId', customerId)

    startTransition(async () => {
      const result = await createWeddingAction(fd)
      if (result.success && result.id) {
        router.push(`/dashboard/weddings/${result.id}/editor?baru=1`)
      } else {
        setError(result.error ?? 'Gagal membuat undangan.')
        // Kesalahan data (nama, slug, pelanggan) diperbaiki di langkah 1, template di langkah 2
        if (result.error) setStep(/template/i.test(result.error) ? 2 : 1)
      }
    })
  }

  const customerOptions = (customers ?? []).map((c) => ({ value: c.id, label: `${c.name} (${c.email})` }))
  const errorBox = error && (
    <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-600">{error}</div>
  )

  return (
    <div className="space-y-6">
      <WizardSteps current={step} onStep={(to) => goStep(to === 1 ? 1 : 2)} />

      {step === 1 && (
        <form onSubmit={(e) => { e.preventDefault(); goStep(2) }} className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <Card className="space-y-6">
            <section className="space-y-3">
              <h2 className="text-base font-semibold text-slate-800">Jenis acara</h2>
              <div className="flex flex-wrap gap-2">
                {Object.values(EVENT_KINDS).map((k) => (
                  <button
                    key={k.key}
                    type="button"
                    onClick={() => pickKind(k.key)}
                    aria-pressed={kindKey === k.key}
                    className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
                      kindKey === k.key
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-slate-300 text-slate-600 hover:border-slate-400 hover:text-slate-800'
                    }`}
                  >
                    {k.label}
                  </button>
                ))}
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="text-base font-semibold text-slate-800">Data undangan</h2>
              {customers && (
                <Select
                  name="customerId"
                  label="Pelanggan"
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  options={[{ value: '', label: customers.length ? '— Pilih pelanggan —' : 'Belum ada pelanggan. Tambahkan dulu di menu Pelanggan.' }, ...customerOptions]}
                  required
                />
              )}
              <div className={`grid grid-cols-1 gap-4 ${kind.single ? '' : 'sm:grid-cols-2'}`}>
                <Input
                  name="groomName"
                  label={kind.nameLabel}
                  placeholder={kind.namePlaceholder}
                  required
                  minLength={2}
                  value={groomName}
                  onChange={(e) => { setGroomName(e.target.value); autoSlug(e.target.value, secondName) }}
                />
                {!kind.single && (
                  <Input
                    name="brideName"
                    label={kind.name2Label}
                    placeholder={kind.name2Placeholder}
                    required
                    minLength={2}
                    value={brideName}
                    onChange={(e) => { setBrideName(e.target.value); autoSlug(groomName, e.target.value) }}
                  />
                )}
              </div>
              <SlugField
                groomName={groomName}
                brideName={secondName}
                value={slug}
                onChange={(s, byUser) => { setSlug(s); if (byUser) setSlugTouched(s !== '') }}
              />
            </section>

            {errorBox}

            <div className="flex gap-3 pt-1">
              <Button type="submit" icon={<ArrowRight className="w-4 h-4" />}>Lanjut: Pilih template</Button>
              <Button type="button" variant="ghost" onClick={() => router.back()}>Batal</Button>
            </div>
          </Card>

          <Card className="space-y-3 text-sm text-slate-600 lg:sticky lg:top-20">
            <h2 className="text-base font-semibold text-slate-800">Cara membuat undangan</h2>
            <ol className="list-decimal space-y-2 pl-5">
              <li><strong className="text-slate-800">Data undangan</strong>: jenis acara, nama, dan alamat undangan.</li>
              <li><strong className="text-slate-800">Template</strong>: pilih desain sesuai jenis acara.</li>
              <li><strong className="text-slate-800">Fitur</strong>: tambahkan {FEATURES.map((f) => f.name).join(' atau ')} bila perlu.</li>
              <li><strong className="text-slate-800">Desain</strong>: isi acara, teks, foto, warna, dan huruf dengan pratinjau langsung.</li>
              <li><strong className="text-slate-800">Bayar & terbit</strong>: bayar harga template dan fitur yang dipilih, lalu terbitkan dan bagikan.</li>
            </ol>
            <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs">Membuat dan mengedit undangan gratis. Pembayaran hanya saat akan diterbitkan.</p>
          </Card>
        </form>
      )}

      {step > 1 && (
        <div className="grid items-start gap-6 pb-20 lg:grid-cols-[minmax(0,1fr)_20rem] lg:pb-0">
          {step === 3 && <FeaturePicker prices={featurePrices} commissions={featureCommissions} value={features} onChange={setFeatures} />}
          {step === 2 && <Card className="space-y-3">
            {kindTemplates.length > 0 && (
              <label className="flex items-center gap-2 text-sm text-slate-600">
                <input type="checkbox" checked={showAllKinds} onChange={(e) => setShowAllKinds(e.target.checked)} className="h-4 w-4" />
                Tampilkan template semua jenis acara (sekarang: {kind.label}, {kindTemplates.length} template)
              </label>
            )}
            <TemplatePicker templates={shownTemplates} value={templateId} onChange={pickTemplate} />
          </Card>}

          <Card className="space-y-4 lg:sticky lg:top-20">
            <h2 className="text-base font-semibold text-slate-800">Ringkasan</h2>
            <div className="relative aspect-square overflow-hidden rounded-lg bg-slate-100">
              {selected?.previewImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={selected.previewImage} alt={selected.name} className="absolute inset-0 h-full w-full object-cover" />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-1 text-xs text-slate-400">
                  <ImageOff className="h-6 w-6" />
                  {selected ? 'Tanpa gambar' : 'Belum memilih template'}
                </div>
              )}
            </div>
            <dl className="space-y-1.5 text-sm">
              <div className="flex justify-between gap-3"><dt className="text-slate-500">Acara</dt><dd className="text-right font-medium text-slate-800">{kind.label}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-slate-500">Nama</dt><dd className="text-right font-medium text-slate-800">{secondName ? `${groomName} & ${secondName}` : groomName}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-slate-500">Template</dt><dd className="text-right font-medium text-slate-800">{selected?.name ?? '—'}</dd></div>
              <div className="flex justify-between gap-3 border-t pt-2"><dt className="text-slate-500">Undangan digital</dt><dd className="text-right font-medium text-slate-800">{selected ? formatPrice(selected.price) : '—'}</dd></div>
              {FEATURES.filter((f) => features.includes(f.key)).map((f) => (
                <div key={f.key} className="flex justify-between gap-3"><dt className="text-slate-500">{f.name}</dt><dd className="text-right font-medium text-slate-800">{formatPrice(featurePrices[f.key])}</dd></div>
              ))}
              <div className="flex justify-between gap-3 border-t pt-2 text-base"><dt className="font-semibold text-slate-800">Total</dt><dd className="text-right font-semibold text-slate-800">{selected ? formatPrice(total) : '—'}</dd></div>
            </dl>

            {errorBox}

            <div className="flex flex-col gap-2">
              <Button type="button" onClick={step === 2 ? () => goStep(3) : create} loading={isPending} disabled={!templateId} icon={<ArrowRight className="w-4 h-4" />}>
                {step === 2 ? 'Lanjut: Pilih fitur' : 'Buat & lanjut ke desain'}
              </Button>
              <Button type="button" variant="ghost" onClick={() => goStep(step === 2 ? 1 : 2)} icon={<ArrowLeft className="w-4 h-4" />}>
                {step === 2 ? 'Kembali ke data' : 'Kembali ke template'}
              </Button>
            </div>
          </Card>

          {/* HP: ringkasan ada di bawah daftar template, jadi tombol lanjut ditempel di bawah layar */}
          {selected && (
            <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t bg-white/95 px-4 py-3 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] backdrop-blur lg:hidden">
              <div className="min-w-0 flex-1 text-sm">
                <p className="truncate font-semibold text-slate-800">{selected.name}</p>
                <p className="text-xs text-slate-500">{step === 3 && 'Total '}{formatPrice(total)}</p>
              </div>
              <Button type="button" onClick={step === 2 ? () => goStep(3) : create} loading={isPending} icon={<ArrowRight className="w-4 h-4" />}>{step === 2 ? 'Pilih fitur' : 'Buat'}</Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

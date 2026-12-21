'use client'
import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { createWeddingAction } from '../_actions/wedding.actions'
import { Input } from '@/presentation/dashboard/components/ui/Input'
import { Select } from '@/presentation/dashboard/components/ui/Input'
import { Button } from '@/presentation/dashboard/components/ui/Button'
import { Card } from '@/presentation/dashboard/components/ui/Card'
import { baseSlug } from '@/lib/wedding-meta'
import { eventKindOf } from '@/lib/event-kinds'
import { SlugField } from './SlugField'
import { TemplatePicker, type TemplateOption } from './TemplatePicker'

interface Props {
  templates: TemplateOption[]
  /** Diisi untuk reseller: undangan wajib dibuat untuk salah satu pelanggannya */
  customers?: { id: string; name: string; email: string }[]
}

export function CreateWeddingForm({ templates, customers }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState('')
  const [brideName, setBrideName] = useState('')
  const [groomName, setGroomName] = useState('')
  const [slug, setSlug] = useState('')
  // Slug mengikuti nama mempelai sampai pengguna mengubahnya sendiri
  const [slugTouched, setSlugTouched] = useState(false)
  const [templateId, setTemplateId] = useState('')

  // Jenis acara mengikuti template: acara satu orang (ulang tahun, khitan, …) hanya butuh satu nama
  const kind = eventKindOf(templates.find((t) => t.id === templateId)?.name)
  const secondName = kind.single ? '' : brideName

  const autoSlug = (groom: string, bride: string) => {
    if (!slugTouched) setSlug(baseSlug(groom, bride))
  }

  const pickTemplate = (id: string) => {
    setTemplateId(id)
    const next = eventKindOf(templates.find((t) => t.id === id)?.name)
    autoSlug(groomName, next.single ? '' : brideName)
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    if (!templateId) {
      setError('Pilih template terlebih dahulu.')
      return
    }
    const formData = new FormData(e.currentTarget)
    formData.set('brideName', secondName)
    formData.set('slug', (slug || baseSlug(groomName, secondName)).replace(/^-+|-+$/g, ''))

    startTransition(async () => {
      const result = await createWeddingAction(formData)
      if (result.success && result.id) {
        router.push(`/dashboard/weddings/${result.id}`)
      } else {
        setError(result.error ?? 'Gagal membuat undangan.')
      }
    })
  }

  const customerOptions = (customers ?? []).map((c) => ({ value: c.id, label: `${c.name} (${c.email})` }))

  return (
    <Card>
      <form onSubmit={handleSubmit} className="space-y-5">
        <TemplatePicker templates={templates} value={templateId} onChange={pickTemplate} />

        {templateId && kind.key !== 'wedding' && (
          <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
            Jenis acara: <strong className="text-slate-800">{kind.label}</strong>
            {kind.single && ' — cukup isi satu nama.'}
          </p>
        )}

        <div className={`grid grid-cols-1 gap-4 ${kind.single ? '' : 'sm:grid-cols-2'}`}>
          <Input
            name="groomName"
            label={kind.nameLabel}
            placeholder={kind.namePlaceholder}
            required
            value={groomName}
            onChange={(e) => { setGroomName(e.target.value); autoSlug(e.target.value, secondName) }}
          />
          {!kind.single && (
            <Input
              name="brideName"
              label={kind.name2Label}
              placeholder={kind.name2Placeholder}
              required
              value={brideName}
              onChange={(e) => { setBrideName(e.target.value); autoSlug(groomName, e.target.value) }}
            />
          )}
        </div>

        {customers && (
          <Select
            name="customerId"
            label="Pelanggan"
            options={[{ value: '', label: customers.length ? '— Pilih pelanggan —' : 'Belum ada pelanggan. Tambahkan dulu di menu Pelanggan.' }, ...customerOptions]}
            required
          />
        )}

        <SlugField
          groomName={groomName}
          brideName={secondName}
          value={slug}
          onChange={(s, byUser) => { setSlug(s); if (byUser) setSlugTouched(s !== '') }}
        />

        <p className="text-xs text-slate-500">
          Judul & deskripsi untuk SEO dan pratinjau WhatsApp dibuat otomatis dari nama & jenis acara.
        </p>

        <input type="hidden" name="timezone" value="Asia/Jakarta" />

        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-600">{error}</div>
        )}

        <div className="flex gap-3 pt-2">
          <Button type="submit" loading={isPending}>Buat Undangan</Button>
          <Button type="button" variant="ghost" onClick={() => router.back()}>Batal</Button>
        </div>
      </form>
    </Card>
  )
}

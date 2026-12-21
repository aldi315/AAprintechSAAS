'use client'
import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { updateWeddingAction } from '../_actions/wedding.actions'
import { Input, Textarea } from '@/presentation/dashboard/components/ui/Input'
import { Button } from '@/presentation/dashboard/components/ui/Button'
import { Card } from '@/presentation/dashboard/components/ui/Card'
import type { WeddingDetail } from '@/application/queries/wedding.queries'
import { SlugField } from '../new/SlugField'
import { eventKindOf } from '@/lib/event-kinds'

interface Props {
  wedding: WeddingDetail
  templates: { id: string; name: string; category: string }[]
}

export function EditWeddingForm({ wedding, templates }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [brideName, setBrideName] = useState(wedding.brideName)
  const [groomName, setGroomName] = useState(wedding.groomName)
  const kind = eventKindOf(wedding.template?.name)
  const [slug, setSlug] = useState(wedding.slug)

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    setSuccess(false)
    const formData = new FormData(e.currentTarget)

    startTransition(async () => {
      const result = await updateWeddingAction(wedding.id, formData)
      if (result.success) {
        setSuccess(true)
        router.refresh()
        setTimeout(() => setSuccess(false), 3000)
      } else {
        setError(result.error ?? 'Gagal menyimpan.')
      }
    })
  }

  return (
    <Card>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input name="groomName" label={kind.nameLabel} value={groomName} onChange={(e) => setGroomName(e.target.value)} required />
          {kind.single
            ? <input type="hidden" name="brideName" value="" />
            : <Input name="brideName" label={kind.name2Label} value={brideName} onChange={(e) => setBrideName(e.target.value)} required />}
        </div>

        <SlugField groomName={groomName} brideName={kind.single ? '' : brideName} value={slug} onChange={(s) => setSlug(s)} excludeId={wedding.id} />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input name="coverImage" label="Cover Image URL" defaultValue={wedding.coverImage ?? ''} />
          <Input name="musicUrl" label="Music URL" defaultValue={wedding.musicUrl ?? ''} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input name="location" label="Lokasi" defaultValue={wedding.location ?? ''} />
          <Input name="mapsUrl" label="Google Maps URL" defaultValue={wedding.mapsUrl ?? ''} />
        </div>

        <hr className="border-slate-100" />
        <div className="space-y-1">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">SEO & Social Sharing</p>
          <p className="text-xs text-slate-500">Dibuat otomatis dari nama mempelai setiap kali disimpan.</p>
          {wedding.metaTitle && (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm">
              <p className="font-semibold text-slate-800">{wedding.metaTitle}</p>
              {wedding.metaDescription && <p className="text-xs text-slate-500 mt-0.5">{wedding.metaDescription}</p>}
            </div>
          )}
        </div>

        {error && <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-600">{error}</div>}
        {success && <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-600">Perubahan berhasil disimpan ✓</div>}

        <div className="flex gap-3 pt-2">
          <Button type="submit" loading={isPending}>Simpan Perubahan</Button>
          <Button type="button" variant="ghost" onClick={() => router.push('/dashboard/weddings')}>Kembali</Button>
        </div>
      </form>
    </Card>
  )
}

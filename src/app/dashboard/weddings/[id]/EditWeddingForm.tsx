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
import { invitationPath } from '@/lib/wedding-meta'
import { Lock } from 'lucide-react'

interface Props {
  wedding: WeddingDetail
  /** Sudah dibayar atau terbit: nama hanya bisa diganti admin */
  namesLocked: boolean
  /** Sudah pernah terbit: alamat hanya bisa diganti admin */
  slugLocked: boolean
}

export function EditWeddingForm({ wedding, namesLocked, slugLocked }: Props) {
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
        {namesLocked && (
          <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <Lock className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              {slugLocked ? 'Undangan ini sudah terbit, jadi nama dan alamatnya terkunci.' : 'Undangan ini sudah dibayar, jadi namanya terkunci.'}
              {' '}Untuk orang atau acara lain, buat undangan baru. Ada salah ketik? Hubungi admin.
            </p>
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input name="groomName" label={kind.nameLabel} value={groomName} onChange={(e) => setGroomName(e.target.value)} disabled={namesLocked} required />
          {kind.single
            ? !namesLocked && <input type="hidden" name="brideName" value="" />
            : <Input name="brideName" label={kind.name2Label} value={brideName} onChange={(e) => setBrideName(e.target.value)} disabled={namesLocked} required />}
        </div>

        {slugLocked ? (
          <div className="space-y-1.5">
            <p className="text-sm font-medium text-slate-700">Slug URL</p>
            <p className="break-all rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm text-slate-600">{invitationPath(wedding.slug)}</p>
          </div>
        ) : <SlugField groomName={groomName} brideName={kind.single ? '' : brideName} value={slug} onChange={(s) => setSlug(s)} excludeId={wedding.id} />}

        <p className="text-sm text-slate-500">Foto, musik, tanggal, dan lokasi acara diisi di langkah Desain.</p>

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
          {!slugLocked && <Button type="submit" loading={isPending}>Simpan Perubahan</Button>}
          <Button type="button" variant="ghost" onClick={() => router.push('/dashboard/weddings')}>Kembali</Button>
        </div>
      </form>
    </Card>
  )
}

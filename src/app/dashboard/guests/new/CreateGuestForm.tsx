'use client'
import { useMemo, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { createGuestsAction } from '../_actions/guest.actions'
import { MAX_GUESTS_PER_BATCH, parseGuestLines } from '@/lib/guest-message'
import { Select } from '@/presentation/dashboard/components/ui/Input'
import { Button } from '@/presentation/dashboard/components/ui/Button'
import { Card } from '@/presentation/dashboard/components/ui/Card'

interface Props {
  weddings: { id: string; label: string }[]
  initialWeddingId: string
}

export function CreateGuestForm({ weddings, initialWeddingId }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [weddingId, setWeddingId] = useState(initialWeddingId)
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const { names, errors } = useMemo(() => parseGuestLines(text), [text])

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    startTransition(async () => {
      const res = await createGuestsAction(weddingId, text)
      if (!res.success) { setError(res.error ?? 'Tamu gagal ditambahkan.'); return }
      router.push(`/dashboard/guests?weddingId=${weddingId}&tambah=${res.added ?? 0}&lewat=${res.skipped ?? 0}`)
    })
  }

  return (
    <Card>
      <form onSubmit={handleSubmit} className="space-y-5">
        <Select
          name="weddingId"
          label="Undangan"
          value={weddingId}
          onChange={(e) => setWeddingId(e.target.value)}
          options={[{ value: '', label: '— Pilih undangan —' }, ...weddings.map((w) => ({ value: w.id, label: w.label }))]}
          required
        />

        <div className="space-y-1.5">
          <label htmlFor="guest-names" className="block text-sm font-medium text-slate-700">Nama tamu</label>
          <p className="text-xs leading-relaxed text-slate-500">
            Satu tamu per baris, sampai {MAX_GUESTS_PER_BATCH} sekaligus. Kontaknya dipilih nanti saat mengirim lewat WhatsApp.
          </p>
          <textarea
            id="guest-names"
            value={text}
            onChange={(e) => { setText(e.target.value); setError('') }}
            rows={12}
            placeholder={'Budi Santoso\nIbu Ratna & Keluarga\nDilla'}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-[#C8A882] focus:ring-1 focus:ring-[#C8A882]/20"
          />
          <p aria-live="polite" className="text-xs text-slate-500">{names.length} tamu</p>
        </div>

        {errors.length > 0 && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
            <p className="font-medium">Perbaiki baris berikut:</p>
            <ul className="mt-1 list-disc pl-5">
              {errors.slice(0, 5).map((e, i) => <li key={i}>{e}</li>)}
              {errors.length > 5 && <li>dan {errors.length - 5} baris lain</li>}
            </ul>
          </div>
        )}
        {error && <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-600">{error}</div>}

        <div className="flex gap-3 pt-2">
          <Button type="submit" loading={isPending} disabled={!names.length || errors.length > 0}>
            {names.length > 1 ? `Tambah ${names.length} Tamu` : 'Tambah Tamu'}
          </Button>
          <Button type="button" variant="ghost" onClick={() => router.back()}>Batal</Button>
        </div>
      </form>
    </Card>
  )
}

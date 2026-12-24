'use client'
/**
 * Ganti template undangan yang sudah dibuat. Desain (isi bagian, warna, huruf) kembali
 * ke bawaan template baru; harga ikut template baru selama belum lunas.
 */
import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight } from 'lucide-react'
import { switchTemplateAction } from '../../_actions/schema.actions'
import { Button } from '@/presentation/dashboard/components/ui/Button'
import { Card } from '@/presentation/dashboard/components/ui/Card'
import { useAlert } from '@/presentation/components/ui/AlertProvider'
import { TemplatePicker, type TemplateOption } from '../../new/TemplatePicker'

const formatPrice = (price: number) => (price > 0 ? `Rp ${price.toLocaleString('id-ID')}` : 'Gratis')

export function TemplateSwitcher({ weddingId, currentTemplateId, templates, paidPrice }: {
  weddingId: string
  currentTemplateId: string
  templates: TemplateOption[]
  /** Harga yang sudah dibayar; null = belum lunas */
  paidPrice: number | null
}) {
  const paid = paidPrice !== null
  const router = useRouter()
  const { showAlert } = useAlert()
  const [templateId, setTemplateId] = useState(currentTemplateId)
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState('')
  const current = templates.find((t) => t.id === currentTemplateId)
  const picked = templates.find((t) => t.id === templateId)
  const changed = templateId !== currentTemplateId
  const tooExpensive = changed && paidPrice !== null && (picked?.price ?? 0) > paidPrice
  const next = `/dashboard/weddings/${weddingId}/fitur`

  const save = () => {
    showAlert(
      'Ganti template?',
      `Desain undangan (isi bagian, warna, dan huruf) akan kembali ke bawaan template "${picked?.name}".${
        paid ? '' : ` Harga menjadi ${formatPrice(picked?.price ?? 0)}.`
      }`,
      'confirm',
      async () => {
        setError('')
        startTransition(async () => {
          const res = await switchTemplateAction(weddingId, templateId)
          if (!res.success) {
            setError(res.error ?? 'Template gagal diganti.')
            return
          }
          router.push(next)
          router.refresh()
        })
      },
    )
  }

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <Card>
        <TemplatePicker templates={templates} value={templateId} onChange={setTemplateId} />
      </Card>
      <Card className="space-y-4 lg:sticky lg:top-20">
        <h2 className="text-base font-semibold text-slate-800">Template</h2>
        <dl className="space-y-1.5 text-sm">
          <div className="flex justify-between gap-3"><dt className="text-slate-500">Sekarang</dt><dd className="text-right font-medium text-slate-800">{current?.name ?? '—'}</dd></div>
          {changed && (
            <div className="flex justify-between gap-3"><dt className="text-slate-500">Baru</dt><dd className="text-right font-medium text-slate-800">{picked?.name}</dd></div>
          )}
          {changed && !paid && (
            <div className="flex justify-between gap-3 border-t pt-2"><dt className="text-slate-500">Harga baru</dt><dd className="text-right font-semibold text-slate-800">{formatPrice(picked?.price ?? 0)}</dd></div>
          )}
        </dl>
        {tooExpensive && (
          <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
            Template ini {formatPrice(picked?.price ?? 0)}, sedangkan undangan Anda lunas untuk {formatPrice(paidPrice ?? 0)}. Pilih template dengan harga sama atau lebih murah, atau hubungi admin AA Printech untuk membayar selisihnya.
          </p>
        )}
        {changed && !tooExpensive && (
          <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">Mengganti template mengembalikan desain ke bawaan template baru.</p>
        )}
        {error && <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-600">{error}</div>}
        {changed ? (
          <Button type="button" onClick={save} loading={isPending} disabled={tooExpensive} icon={<ArrowRight className="w-4 h-4" />}>Ganti & lanjut ke fitur</Button>
        ) : (
          <Button type="button" onClick={() => router.push(next)} icon={<ArrowRight className="w-4 h-4" />}>Lanjut: Fitur</Button>
        )}
      </Card>
    </div>
  )
}

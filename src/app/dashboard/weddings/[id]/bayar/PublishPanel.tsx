'use client'
/**
 * Langkah terakhir wizard: terbitkan undangan setelah lunas (atau gratis).
 */
import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Copy, ExternalLink, Globe, Lock } from 'lucide-react'
import { setPublishedAction } from '../../_actions/wedding.actions'
import { useAlert } from '@/presentation/components/ui/AlertProvider'
import { publishWarning } from '@/lib/active-period'
import { Button } from '@/presentation/dashboard/components/ui/Button'

export function PublishPanel({ weddingId, status, canPublish, path, locked, paid, publishedBefore, activeText }: {
  weddingId: string
  status: string
  /** Lunas atau gratis */
  canPublish: boolean
  /** Alamat undangan, mis. /invitation/andi-sinta */
  path: string
  /** Setelah terbit, hanya admin yang bisa membatalkannya */
  locked: boolean
  paid: boolean
  publishedBefore: boolean
  /** Mis. "Aktif sampai 24 Juni 2027" */
  activeText: string | null
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const { showAlert } = useAlert()
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const published = status === 'PUBLISHED'

  const publish = () => {
    setError('')
    startTransition(async () => {
      const res = await setPublishedAction(weddingId, true)
      if (!res.success) setError(res.error ?? 'Undangan gagal diterbitkan.')
      router.refresh()
    })
  }

  const copy = async () => {
    await navigator.clipboard.writeText(`${window.location.origin}${path}`)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (published) {
    return (
      <div className="space-y-3">
        <p className="flex items-center gap-2 text-sm font-medium text-emerald-700"><Globe className="w-4 h-4" /> Undangan sudah terbit dan bisa dibagikan.</p>
        {activeText && <p className="text-sm font-semibold text-foreground">{activeText}</p>}
        <div className="flex flex-wrap gap-2">
          <a href={path} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90">
            <ExternalLink className="w-4 h-4" /> Buka undangan
          </a>
          <Button type="button" variant="outline" onClick={copy} icon={<Copy className="w-4 h-4" />}>{copied ? 'Tersalin ✓' : 'Salin tautan'}</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {canPublish ? (
        <p className="text-sm text-muted-foreground">Pembayaran beres. Terbitkan agar undangan bisa dibuka tamu.</p>
      ) : (
        <p className="flex items-start gap-2 text-sm text-muted-foreground"><Lock className="mt-0.5 w-4 h-4 shrink-0" /> Tombol terbit aktif setelah pembayaran lunas.</p>
      )}
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <Button type="button" onClick={() => showAlert('Publish undangan?', publishWarning({ locked, paid, publishedBefore }), 'confirm', publish)} loading={isPending} disabled={!canPublish} icon={<Globe className="w-4 h-4" />}>
        Terbitkan undangan
      </Button>
    </div>
  )
}

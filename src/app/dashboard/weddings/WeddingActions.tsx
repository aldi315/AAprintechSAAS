'use client'
/**
 * WeddingActions — tombol di kartu undangan (lihat, edit, publish, hapus)
 */
import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { setPublishedAction, deleteWeddingAction } from './_actions/wedding.actions'
import { Pencil, ExternalLink, Trash2, Globe, GlobeLock, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { Button } from "@/components/ui/button"
import { useAlert } from '@/presentation/components/ui/AlertProvider'
import { invitationPath } from '@/lib/wedding-meta'
import { publishWarning } from '@/lib/active-period'

interface Props {
  weddingId: string
  slug: string
  status: string
  /** Reseller & pelanggan tidak bisa unpublish, atau menghapus undangan yang sudah dibayar/publish */
  locked: boolean
  paid: boolean
  publishedBefore: boolean
}

export function WeddingActions({ weddingId, slug, status, locked, paid, publishedBefore }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [showConfirm, setShowConfirm] = useState(false)
  const { showAlert } = useAlert()
  const published = status === 'PUBLISHED'

  const setPublished = (publish: boolean) => {
    startTransition(async () => {
      const result = await setPublishedAction(weddingId, publish)
      // Mis. undangan berbayar yang belum lunas tidak bisa diterbitkan
      if (!result.success) {
        showAlert(publish ? 'Belum bisa publish' : 'Belum bisa unpublish', result.error ?? 'Status undangan gagal diubah.', 'error')
      }
      router.refresh()
    })
  }

  const handlePublish = () =>
    showAlert('Publish undangan?', publishWarning({ locked, paid, publishedBefore }), 'confirm', () => setPublished(true))

  const handleDelete = () => {
    startTransition(async () => {
      const result = await deleteWeddingAction(weddingId)
      setShowConfirm(false)
      if (!result.success) showAlert('Tidak bisa dihapus', result.error ?? 'Undangan gagal dihapus.', 'error')
      router.refresh()
    })
  }

  if (showConfirm) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-foreground">Hapus undangan ini?</span>
        <Button variant="destructive" size="sm" onClick={handleDelete} disabled={isPending}>
          {isPending && <Loader2 className="w-4 h-4 animate-spin" />} Ya, hapus
        </Button>
        <Button variant="outline" size="sm" onClick={() => setShowConfirm(false)}>Batal</Button>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-1.5">
        <Button variant="outline" size="sm" asChild>
          <a href={invitationPath(slug)} target="_blank" rel="noopener noreferrer">
            <ExternalLink className="w-4 h-4" /> Lihat
          </a>
        </Button>
        <Button variant="outline" size="sm" asChild>
          <Link href={`/dashboard/weddings/${weddingId}`}>
            <Pencil className="w-4 h-4" /> Edit
          </Link>
        </Button>
        {!published && (
          <Button variant="outline" size="sm" onClick={handlePublish} disabled={isPending}>
            {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Globe className="w-4 h-4" />} Publish
          </Button>
        )}
        {published && !locked && (
          <Button variant="outline" size="sm" onClick={() => setPublished(false)} disabled={isPending}>
            {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <GlobeLock className="w-4 h-4" />} Unpublish
          </Button>
        )}
        {!(locked && (paid || published)) && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowConfirm(true)}
            className="text-destructive hover:text-destructive hover:bg-destructive/10"
          >
            <Trash2 className="w-4 h-4" /> Hapus
          </Button>
        )}
      </div>
      {locked && (paid || published) && <p className="text-xs text-muted-foreground">Perlu {published ? 'unpublish' : 'dihapus'}? Hubungi admin.</p>}
    </div>
  )
}

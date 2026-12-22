'use client'
/**
 * Isi ucapan tamu di tabel RSVP: dipotong 2 baris, bisa dibuka penuh dan dihapus.
 */
import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, Trash2 } from 'lucide-react'
import { useAlert } from '@/presentation/components/ui/AlertProvider'

export function WishCell({ id, message, guestName, onDelete }: {
  id: string
  message: string | null
  guestName: string
  onDelete: (id: string) => Promise<{ success: boolean; error?: string }>
}) {
  const router = useRouter()
  const { showAlert } = useAlert()
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const text = (message ?? '').trim()
  if (!text) return <span className="text-muted-foreground">-</span>

  const long = text.length > 90 || text.includes('\n')
  const remove = () =>
    showAlert('Hapus ucapan?', `Ucapan dari "${guestName}" akan dihapus dari undangan. Konfirmasi kehadirannya tetap tersimpan.`, 'confirm', async () => {
      startTransition(async () => {
        const res = await onDelete(id)
        if (!res.success) showAlert('Gagal', res.error ?? 'Ucapan gagal dihapus.', 'error')
        router.refresh()
      })
    })

  return (
    <div className="flex min-w-[14rem] max-w-md items-start gap-2">
      <div className="min-w-0 flex-1">
        <p className={`whitespace-pre-line break-words text-xs text-foreground/80 ${open ? '' : 'line-clamp-2'}`}>{text}</p>
        {long && (
          <button type="button" onClick={() => setOpen(!open)} className="mt-0.5 text-[11px] font-medium text-primary hover:underline">
            {open ? 'Tutup' : 'Selengkapnya'}
          </button>
        )}
      </div>
      <button
        type="button"
        onClick={remove}
        disabled={isPending}
        title="Hapus ucapan"
        aria-label={`Hapus ucapan dari ${guestName}`}
        className="shrink-0 rounded p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
      >
        {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
      </button>
    </div>
  )
}

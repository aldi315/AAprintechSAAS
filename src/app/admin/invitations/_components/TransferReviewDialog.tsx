'use client'
import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Check, ExternalLink, Loader2, X } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useAlert } from '@/presentation/components/ui/AlertProvider'
import type { ManualMethod } from '@/lib/bank-transfer.shared'
import { reviewTransferAction } from '@/application/actions/transfer-review.actions'

export type PendingTransfer = {
  id: string
  amount: number
  createdAt: string
  method: ManualMethod
  proofUrl: string
  senderName: string
  senderBank: string
  note?: string
  submittedBy?: string | null
}

const rupiah = (n: number) => `Rp ${Math.round(n).toLocaleString('id-ID')}`

export function TransferReviewDialog({ transfer, weddingName, price, onClose }: {
  transfer: PendingTransfer
  weddingName: string
  price: number
  onClose: () => void
}) {
  const router = useRouter()
  const { showAlert } = useAlert()
  const [rejecting, setRejecting] = useState(false)
  const [reason, setReason] = useState('')
  const [isPending, startTransition] = useTransition()
  const mismatch = Math.round(transfer.amount) !== Math.round(price)

  const decide = (approve: boolean) => {
    startTransition(async () => {
      const res = await reviewTransferAction(transfer.id, approve, reason)
      if (!res.success) { showAlert('Gagal', res.error, 'error'); return }
      showAlert(
        approve ? 'Pembayaran dikonfirmasi' : 'Bukti ditolak',
        approve ? `Undangan ${weddingName} sekarang lunas.` : 'Pelanggan akan melihat alasan penolakan dan bisa mengirim bukti baru.',
        'success',
      )
      onClose()
      router.refresh()
    })
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Bukti bayar — {weddingName}</DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 sm:grid-cols-[1fr_220px]">
          <a href={transfer.proofUrl} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-lg border bg-muted">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={transfer.proofUrl} alt="Bukti bayar" className="max-h-[60vh] w-full object-contain" />
          </a>
          <dl className="space-y-3 text-sm">
            <div><dt className="text-xs text-muted-foreground">Nominal tagihan</dt><dd className="font-semibold text-foreground">{rupiah(price)}</dd></div>
            {mismatch && (
              <p className="rounded-md bg-amber-50 p-2 text-xs text-amber-900 dark:bg-amber-500/10 dark:text-amber-300">
                Tagihannya berubah sejak bukti dikirim ({rupiah(transfer.amount)}). Cocokkan dengan nominal di bukti.
              </p>
            )}
            <div><dt className="text-xs text-muted-foreground">Cara bayar</dt><dd className="text-foreground">{transfer.method === 'qris' ? 'QRIS' : 'Transfer bank'}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Pengirim</dt><dd className="text-foreground">{transfer.senderName}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Bank / e-wallet pengirim</dt><dd className="text-foreground">{transfer.senderBank}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Dikirim</dt><dd className="text-foreground">{new Date(transfer.createdAt).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' })}</dd></div>
            {transfer.submittedBy && <div><dt className="text-xs text-muted-foreground">Akun</dt><dd className="break-all text-foreground">{transfer.submittedBy}</dd></div>}
            {transfer.note && <div><dt className="text-xs text-muted-foreground">Catatan</dt><dd className="text-foreground">{transfer.note}</dd></div>}
            <a href={transfer.proofUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
              Buka gambar penuh <ExternalLink className="w-3 h-3" />
            </a>
          </dl>
        </div>

        <p className="text-xs text-muted-foreground">{transfer.method === 'qris' ? 'Cek riwayat transaksi QRIS (aplikasi DANA) Anda dulu:' : 'Cek mutasi rekening Anda dulu:'} pastikan dana {rupiah(transfer.amount)} benar-benar sudah masuk sebelum mengonfirmasi.</p>

        {rejecting ? (
          <div className="space-y-2">
            <label htmlFor="rejectReason" className="text-sm font-medium text-foreground">Alasan penolakan</label>
            <textarea
              id="rejectReason"
              rows={2}
              maxLength={200}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Contoh: nominal kurang Rp 5.000 / dana belum masuk / gambar tidak terbaca"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400"
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setRejecting(false)} disabled={isPending}>Batal</Button>
              <Button variant="destructive" onClick={() => decide(false)} disabled={isPending || !reason.trim()}>
                {isPending && <Loader2 className="w-4 h-4 animate-spin" />} Tolak bukti
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setRejecting(true)} disabled={isPending}>
              <X className="w-4 h-4" /> Tolak
            </Button>
            <Button onClick={() => decide(true)} disabled={isPending}>
              {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} Konfirmasi lunas
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

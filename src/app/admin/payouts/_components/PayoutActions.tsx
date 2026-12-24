'use client'
import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Check, CheckCircle2, Copy, Loader2, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { processPayoutAction } from '../_actions/payout.actions'

export function PayoutActions({ id, amount, reseller, account, number }: { id: string; amount: string; reseller: string; account: string; number: string }) {
  const router = useRouter()
  const [mode, setMode] = useState<'paid' | 'reject' | null>(null)
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [isPending, startTransition] = useTransition()
  const paid = mode === 'paid'

  const open = (next: 'paid' | 'reject') => { setNote(''); setError(''); setMode(next) }
  const copy = () => navigator.clipboard.writeText(number.replace(/\D/g, '')).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500) }, () => {})
  const save = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    startTransition(async () => {
      const res = await processPayoutAction(id, paid, note).catch(() => ({ success: false as const, error: 'Periksa koneksi internet, lalu coba lagi.' }))
      if (!res.success) return setError(res.error)
      setMode(null)
      router.refresh()
    })
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button type="button" size="sm" variant="outline" onClick={copy}>{copied ? <Check /> : <Copy />} {copied ? 'Tersalin' : 'Salin rekening'}</Button>
      <Button type="button" size="sm" onClick={() => open('paid')}><CheckCircle2 /> Sudah ditransfer</Button>
      <Button type="button" size="sm" variant="outline" onClick={() => open('reject')}><XCircle /> Tolak</Button>
      <Dialog open={mode !== null} onOpenChange={(o) => !o && !isPending && setMode(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{paid ? `Sudah transfer ${amount}?` : `Tolak pencairan ${amount}?`}</DialogTitle>
            <DialogDescription>{paid ? `Pastikan uangnya sudah Anda kirim ke ${account}. Status ini tidak bisa diubah lagi.` : `Saldo kembali ke ${reseller} dan bisa diajukan lagi.`}</DialogDescription>
          </DialogHeader>
          <form onSubmit={save} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="payout-note">{paid ? 'Catatan untuk reseller (boleh kosong)' : 'Alasan penolakan'}</Label>
              <Input id="payout-note" value={note} maxLength={200} onChange={(e) => setNote(e.target.value)} placeholder={paid ? 'Nomor referensi transfer' : 'Mis. nama pemilik rekening tidak cocok'} />
            </div>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setMode(null)} disabled={isPending}>Batal</Button>
              <Button type="submit" variant={paid ? 'default' : 'destructive'} disabled={isPending}>{isPending && <Loader2 className="animate-spin" />} {paid ? 'Ya, sudah ditransfer' : 'Tolak pencairan'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}

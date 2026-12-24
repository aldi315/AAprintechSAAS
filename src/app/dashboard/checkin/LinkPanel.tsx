'use client'
/** Tautan scan untuk resepsionis: aktifkan, bagikan, ganti, matikan. */
import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Check, Copy, Loader2, MessageCircle, Power, QrCode, RefreshCw, ScanLine } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAlert } from '@/presentation/components/ui/AlertProvider'
import { whatsappSendUrl } from '@/lib/guest-message'
import { disableCheckInLinkAction, renewCheckInLinkAction } from './_actions/link.actions'

export function LinkPanel({ weddingId, url, hosts }: { weddingId: string; url: string | null; hosts: string }) {
  const router = useRouter()
  const { showAlert } = useAlert()
  const [copied, setCopied] = useState(false)
  const [isPending, startTransition] = useTransition()

  const run = (action: (id: string) => Promise<{ success: boolean; error?: string }>) =>
    startTransition(async () => {
      const res = await action(weddingId)
      if (!res.success) showAlert('Gagal', res.error ?? 'Coba lagi.', 'error')
      router.refresh()
    })

  if (!url) {
    return (
      <div className="flex flex-col gap-4 rounded-xl border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="font-semibold text-foreground">Aktifkan QR tamu</p>
          <p className="max-w-[65ch] text-sm text-muted-foreground">
            Setiap tamu di daftar mendapat tombol QR di undangannya, termasuk undangan yang sudah terkirim. Resepsionis mendapat satu tautan untuk scan dari HP, tanpa akun.
          </p>
        </div>
        <Button onClick={() => run(renewCheckInLinkAction)} disabled={isPending} className="shrink-0">
          {isPending ? <Loader2 className="animate-spin" /> : <QrCode />} Aktifkan
        </Button>
      </div>
    )
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      showAlert('Tidak bisa menyalin', 'Tekan lama tautannya untuk menyalin sendiri.', 'error')
    }
  }
  const message = `Tautan scan buku tamu untuk acara ${hosts}:\n\n${url}\n\nBuka lewat Chrome atau Safari, lalu tekan "Nyalakan kamera". Jangan dibagikan ke tamu.`

  return (
    <div className="space-y-4 rounded-xl border bg-card p-5">
      <div className="space-y-1">
        <p className="font-semibold text-foreground">Tautan untuk resepsionis</p>
        <p className="text-sm text-muted-foreground">Bisa dibuka di beberapa HP sekaligus. Siapa pun yang punya tautan ini bisa melihat nama tamu, jadi kirim hanya ke petugas.</p>
      </div>
      <p className="break-all rounded-lg bg-muted px-3 py-2 font-mono text-xs text-foreground">{url}</p>
      <div className="flex flex-wrap gap-2">
        <Button asChild><a href={url} target="_blank" rel="noopener noreferrer"><ScanLine /> Buka halaman scan</a></Button>
        <Button variant="outline" asChild><a href={whatsappSendUrl(message)} target="_blank" rel="noopener noreferrer"><MessageCircle /> Kirim ke petugas</a></Button>
        <Button variant="outline" onClick={copy}>{copied ? <Check /> : <Copy />} {copied ? 'Tersalin' : 'Salin tautan'}</Button>
        <Button variant="ghost" disabled={isPending} onClick={() => showAlert('Ganti tautan?', 'Tautan lama langsung berhenti berlaku. Petugas perlu dikirimi tautan yang baru.', 'confirm', () => run(renewCheckInLinkAction))}><RefreshCw /> Ganti tautan</Button>
        <Button variant="ghost" disabled={isPending} onClick={() => showAlert('Matikan QR tamu?', 'Tombol QR hilang dari undangan dan tautan petugas berhenti berlaku. Catatan tamu yang sudah datang tetap tersimpan.', 'confirm', () => run(disableCheckInLinkAction))}><Power /> Matikan</Button>
      </div>
    </div>
  )
}

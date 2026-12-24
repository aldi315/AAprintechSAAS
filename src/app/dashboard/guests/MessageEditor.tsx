'use client'
import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { fillMessage, LINK_TAG, MAX_MESSAGE, messagePresets, NAME_TAG } from '@/lib/guest-message'
import { saveGuestMessageAction } from './_actions/guest.actions'

export function MessageEditor({ weddingId, initial, hosts }: { weddingId: string; initial: string; hosts: string }) {
  const router = useRouter()
  const [text, setText] = useState(initial)
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null)
  const [isPending, startTransition] = useTransition()

  const change = (value: string) => { setText(value); setResult(null) }
  const save = () =>
    startTransition(async () => {
      const res = await saveGuestMessageAction(weddingId, text)
      setResult(res.success ? { ok: true, text: 'Tersimpan. Semua tombol kirim memakai teks ini.' } : { ok: false, text: res.error ?? 'Teks gagal disimpan.' })
      if (res.success) router.refresh()
    })

  return (
    <details className="rounded-xl border bg-card">
      <summary className="cursor-pointer p-4 text-sm font-semibold text-foreground">Teks pengantar</summary>
      <div className="grid gap-4 border-t p-4 lg:grid-cols-2">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            Pakai contoh:
            {messagePresets(hosts).map((p) => (
              <Button key={p.label} type="button" variant="outline" size="xs" onClick={() => change(p.text)}>{p.label}</Button>
            ))}
          </div>
          <label htmlFor="guest-message" className="block text-xs leading-relaxed text-muted-foreground">
            <strong className="text-foreground">{NAME_TAG}</strong> diganti nama tamu, <strong className="text-foreground">{LINK_TAG}</strong> diganti tautan undangannya.
          </label>
          <textarea
            id="guest-message"
            value={text}
            onChange={(e) => change(e.target.value)}
            rows={12}
            maxLength={MAX_MESSAGE}
            className="w-full rounded-lg border bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <div className="flex flex-wrap items-center gap-3">
            <Button type="button" onClick={save} disabled={isPending || text.trim() === initial.trim()}>
              {isPending && <Loader2 className="animate-spin" />} Simpan teks
            </Button>
            {result && <p role="status" className={`text-sm ${result.ok ? 'text-emerald-700 dark:text-emerald-400' : 'text-destructive'}`}>{result.text}</p>}
          </div>
        </div>
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground">Contoh pesan yang diterima tamu</p>
          <p className="whitespace-pre-wrap break-words rounded-lg bg-muted p-4 text-sm text-foreground">
            {fillMessage(text, 'Budi Santoso', 'https://…/undangan-anda')}
          </p>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Foto kecil di WhatsApp diambil dari foto sampul yang Anda unggah di langkah Desain. Bila belum ada, yang tampil kartu berisi nama acara.
          </p>
        </div>
      </div>
    </details>
  )
}

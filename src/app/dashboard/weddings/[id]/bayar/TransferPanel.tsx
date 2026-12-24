'use client'
import { useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Check, Clock, Copy, Download, ImageUp, Landmark, Loader2, QrCode, XCircle } from 'lucide-react'
import type { BankAccount, ManualMethod } from '@/lib/bank-transfer.shared'
import { submitTransferProofAction } from './_actions/transfer.actions'

export type LastTransfer = {
  status: 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED'
  method: ManualMethod
  proofUrl: string
  senderName: string
  senderBank: string
  createdAt: string
  rejectReason?: string
}

const rupiah = (n: number) => `Rp ${Math.round(n).toLocaleString('id-ID')}`
const fieldClass = 'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/40'

function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      type="button"
      onClick={() => {
        void navigator.clipboard?.writeText(text)
        setCopied(true)
        setTimeout(() => setCopied(false), 1500)
      }}
      className="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium text-foreground hover:bg-muted"
      aria-label={`Salin ${label}`}
    >
      {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
      {copied ? 'Tersalin' : 'Salin'}
    </button>
  )
}

export function TransferPanel({ weddingId, amount, accounts, qrisUrl, payerName, last }: {
  weddingId: string
  amount: number
  accounts: BankAccount[]
  /** null = QRIS tidak dipakai */
  qrisUrl: string | null
  payerName: string
  last: LastTransfer | null
}) {
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const [picked, setPicked] = useState<ManualMethod>(last?.method ?? 'qris')
  const method: ManualMethod = !qrisUrl ? 'bank' : !accounts.length ? 'qris' : picked
  const isQris = method === 'qris'
  const [preview, setPreview] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()
  const waiting = last?.status === 'PENDING'
  // Bukti yang sedang diperiksa menyembunyikan form, kecuali pengguna mau mengirim ulang
  const [resend, setResend] = useState(false)
  const showForm = !waiting || resend

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    const fd = new FormData(e.currentTarget)
    fd.set('weddingId', weddingId)
    fd.set('method', method)
    startTransition(async () => {
      const res = await submitTransferProofAction(fd)
      if (!res.success) { setError(res.error); return }
      setPreview(null)
      setResend(false)
      router.refresh()
    })
  }

  return (
    <div className="space-y-4 text-sm">
      {qrisUrl && accounts.length > 0 && (
        <div className="flex rounded-lg bg-muted p-1" role="group" aria-label="Cara bayar">
          {([['qris', 'QRIS', QrCode], ['bank', 'Transfer Bank', Landmark]] as const).map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              onClick={() => setPicked(key)}
              aria-pressed={method === key}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-md py-2 text-sm font-semibold ${method === key ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground'}`}
            >
              <Icon className="w-4 h-4" /> {label}
            </button>
          ))}
        </div>
      )}

      <div className="flex items-baseline justify-between">
        <span className="text-muted-foreground">Total bayar</span>
        <span className="flex items-center gap-2">
          <span className="text-xl font-bold text-foreground">{rupiah(amount)}</span>
          <CopyButton text={String(Math.round(amount))} label="nominal" />
        </span>
      </div>

      {isQris && qrisUrl ? (
        <div className="space-y-3">
          <a href={qrisUrl} target="_blank" rel="noreferrer" title="Buka QRIS ukuran penuh" className="mx-auto block max-w-[300px] overflow-hidden rounded-lg border">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qrisUrl} alt="Kode QRIS AA Printech" className="w-full" />
          </a>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Pindai dengan aplikasi bank atau e-wallet apa saja, lalu ketik nominal <b className="text-foreground">{rupiah(amount)}</b>.
            Membayar dari HP ini? Simpan gambarnya, lalu pilih dari galeri di menu pindai QRIS.
          </p>
          <a href={qrisUrl} download className="flex w-full items-center justify-center gap-2 rounded-lg border px-4 py-2.5 font-medium text-foreground hover:bg-muted">
            <Download className="w-4 h-4" /> Simpan gambar QRIS
          </a>
        </div>
      ) : (
      <div className="space-y-2">
        <p className="text-xs font-medium text-muted-foreground">Transfer ke salah satu rekening:</p>
        {accounts.map((a) => (
          <div key={`${a.bank}-${a.number}`} className="flex items-center justify-between gap-3 rounded-lg border p-3">
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                <Landmark className="w-3.5 h-3.5" /> {a.bank}
              </p>
              <p className="mt-0.5 font-mono text-base font-semibold text-foreground">{a.number}</p>
              <p className="text-xs text-muted-foreground">a.n. {a.holder}</p>
            </div>
            <CopyButton text={a.number.replace(/\D/g, '')} label={`nomor rekening ${a.bank}`} />
          </div>
        ))}
      </div>
      )}

      {waiting && last && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
          <p className="flex items-center gap-2 font-semibold"><Clock className="w-4 h-4" /> Bukti bayar sedang diperiksa</p>
          <p className="mt-1 text-xs">
            Dikirim {new Date(last.createdAt).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' })} · {last.method === 'qris' ? 'QRIS' : 'Transfer'} dari {last.senderBank} a.n. {last.senderName}.
            Undangan bisa diterbitkan setelah admin mengonfirmasi.
          </p>
          <div className="mt-2 flex items-center gap-3">
            <a href={last.proofUrl} target="_blank" rel="noreferrer">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={last.proofUrl} alt="Bukti bayar yang dikirim" className="h-16 w-16 rounded-md border object-cover" />
            </a>
            {!resend && (
              <button type="button" onClick={() => setResend(true)} className="text-xs font-semibold underline">
                Kirim ulang bukti
              </button>
            )}
          </div>
        </div>
      )}

      {last?.status === 'FAILED' && last.rejectReason && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
          <p className="flex items-center gap-2 font-semibold"><XCircle className="w-4 h-4" /> Bukti bayar ditolak</p>
          <p className="mt-1 text-xs">Alasan: {last.rejectReason}. Silakan kirim bukti yang benar.</p>
        </div>
      )}

      {showForm && (
        <form onSubmit={submit} className="space-y-3 border-t pt-4">
          <p className="text-xs font-medium text-muted-foreground">Sudah bayar? Kirim buktinya:</p>
          <div>
            <label htmlFor="senderName" className="text-xs font-medium text-foreground">{isQris ? 'Nama pengirim' : 'Nama pemilik rekening pengirim'}</label>
            <input id="senderName" name="senderName" required defaultValue={payerName} className={fieldClass} placeholder={isQris ? 'Sesuai akun e-wallet atau bank' : 'Sesuai buku tabungan'} />
          </div>
          <div>
            <label htmlFor="senderBank" className="text-xs font-medium text-foreground">Bank / e-wallet pengirim</label>
            <input id="senderBank" name="senderBank" required className={fieldClass} placeholder="BCA, BRI, DANA, ..." />
          </div>
          <div>
            <label htmlFor="proof" className="text-xs font-medium text-foreground">Foto / screenshot bukti bayar</label>
            <label
              htmlFor="proof"
              className="mt-1 flex cursor-pointer items-center gap-3 rounded-lg border-2 border-dashed border-slate-300 p-3 hover:bg-muted/50"
            >
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={preview} alt="Pratinjau bukti bayar" className="h-16 w-16 rounded-md object-cover" />
              ) : (
                <span className="flex h-16 w-16 items-center justify-center rounded-md bg-muted"><ImageUp className="w-6 h-6 text-muted-foreground" /></span>
              )}
              <span className="text-xs text-muted-foreground">{preview ? 'Ganti gambar' : 'Pilih gambar'} · JPG, PNG, WEBP, maks. 5MB</span>
            </label>
            <input
              ref={inputRef}
              id="proof"
              name="proof"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              required
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0]
                setPreview(f ? URL.createObjectURL(f) : null)
              }}
            />
          </div>
          <div>
            <label htmlFor="note" className="text-xs font-medium text-foreground">Catatan <span className="font-normal text-muted-foreground">(opsional)</span></label>
            <textarea id="note" name="note" rows={2} maxLength={300} className={fieldClass} />
          </div>

          {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">{error}</p>}

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={isPending}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImageUp className="w-4 h-4" />}
              Kirim Bukti Bayar
            </button>
            {resend && (
              <button type="button" onClick={() => setResend(false)} className="rounded-lg border px-4 text-sm font-medium text-foreground hover:bg-muted">
                Batal
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  )
}

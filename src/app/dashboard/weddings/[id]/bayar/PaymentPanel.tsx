'use client'
import { useEffect, useState, useTransition } from 'react'
import Script from 'next/script'
import { useRouter } from 'next/navigation'
import { CheckCircle2, Clock, CreditCard, Loader2, RefreshCw } from 'lucide-react'
import { checkPaymentAction, createPaymentAction } from './_actions/payment.actions'

interface SnapResult { order_id?: string; transaction_status?: string }
interface SnapCallbacks {
  onSuccess?: (r: SnapResult) => void
  onPending?: (r: SnapResult) => void
  onError?: (r: SnapResult) => void
  onClose?: () => void
}
declare global {
  interface Window { snap?: { pay: (token: string, cb?: SnapCallbacks) => void } }
}

const rupiah = (n: number) => `Rp ${Math.round(n).toLocaleString('id-ID')}`

export function PaymentPanel({ weddingId, amount, paid, free, paidAt, payer, enabled, snapUrl, clientKey, pendingOrderId, otherMethods }: {
  weddingId: string
  amount: number
  paid: boolean
  free: boolean
  paidAt: string | null
  payer: { name: string; email: string }
  enabled: boolean
  snapUrl: string
  clientKey: string
  pendingOrderId: string | null
  /** Ada QRIS manual atau transfer bank di sebelahnya */
  otherMethods: boolean
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [snapReady, setSnapReady] = useState(false)
  const [orderId, setOrderId] = useState<string | null>(pendingOrderId)
  const [message, setMessage] = useState<{ tone: 'info' | 'error' | 'success'; text: string } | null>(null)

  const check = (id: string, silent = false) =>
    checkPaymentAction(id).then((r) => {
      if (!r.success) { if (!silent) setMessage({ tone: 'error', text: r.error }); return }
      if (r.status === 'PAID') {
        setMessage({ tone: 'success', text: 'Pembayaran berhasil! Undangan Anda sudah lunas.' })
        router.refresh()
      } else if (r.status === 'FAILED') {
        setOrderId(null)
        if (!silent) setMessage({ tone: 'error', text: 'Transaksi gagal atau kedaluwarsa. Silakan bayar ulang.' })
      } else if (!silent) {
        setMessage({ tone: 'info', text: 'Pembayaran belum diterima. Selesaikan pembayaran sesuai instruksi, lalu cek lagi.' })
      }
    })

  // Saat halaman dibuka kembali (mis. setelah transfer VA), cek status transaksi terakhir
  useEffect(() => {
    if (pendingOrderId && !paid) void check(pendingOrderId, true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const pay = () => {
    setMessage(null)
    startTransition(async () => {
      const r = await createPaymentAction(weddingId)
      if (!r.success) { setMessage({ tone: 'error', text: r.error }); return }
      setOrderId(r.orderId)
      if (!window.snap) { window.location.href = r.redirectUrl; return }
      window.snap.pay(r.token, {
        onSuccess: () => void check(r.orderId),
        onPending: () => setMessage({ tone: 'info', text: 'Menunggu pembayaran. Ikuti instruksi pembayaran, status akan diperbarui otomatis.' }),
        onError: () => setMessage({ tone: 'error', text: 'Pembayaran gagal. Silakan coba lagi.' }),
        onClose: () => void check(r.orderId, true),
      })
    })
  }

  if (free) {
    return <p className="rounded-lg bg-muted p-4 text-sm text-muted-foreground">Undangan ini gratis — tidak perlu pembayaran.</p>
  }

  if (paid) {
    return (
      <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
        <p className="flex items-center gap-2 font-semibold"><CheckCircle2 className="w-5 h-5" /> Lunas {rupiah(amount)}</p>
        {paidAt && <p className="mt-1 text-xs opacity-80">Dibayar {new Date(paidAt).toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Asia/Jakarta' })}</p>}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {enabled && <Script src={snapUrl} data-client-key={clientKey} strategy="afterInteractive" onReady={() => setSnapReady(true)} />}

      <div className="space-y-3 text-sm">
        <div>
          <label className="block text-xs font-medium text-muted-foreground">Nama pembayar</label>
          <p className="mt-0.5 font-medium text-foreground">{payer.name || '-'}</p>
        </div>
        <div>
          <label className="block text-xs font-medium text-muted-foreground">Email (bukti pembayaran)</label>
          <p className="mt-0.5 font-medium text-foreground break-all">{payer.email || '-'}</p>
        </div>
        <div className="flex items-baseline justify-between border-t pt-3">
          <span className="text-muted-foreground">Total bayar</span>
          <span className="text-xl font-bold text-foreground">{rupiah(amount)}</span>
        </div>
      </div>

      {message && (
        <div className={`rounded-lg p-3 text-sm ${
          message.tone === 'error' ? 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300'
          : message.tone === 'success' ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-300'
          : 'bg-amber-50 text-amber-900 dark:bg-amber-500/10 dark:text-amber-300'
        }`}>
          {message.text}
        </div>
      )}

      {enabled ? (
        <>
          <button
            type="button"
            onClick={pay}
            disabled={isPending || !snapReady}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {isPending || !snapReady ? <Loader2 className="w-4 h-4 animate-spin" /> : <CreditCard className="w-4 h-4" />}
            Bayar Sekarang
          </button>
        </>
      ) : (
        <p className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-500/10 dark:text-amber-300">
          <Clock className="w-4 h-4 shrink-0 mt-0.5" />
          {otherMethods
            ? 'Pembayaran online sedang tidak aktif. Bila Anda sudah membayar, cek statusnya di bawah. Bila belum, pakai cara bayar yang lain.'
            : 'Pembayaran online sedang tidak aktif. Hubungi admin AA Printech untuk membayar.'}
        </p>
      )}
      {orderId && (
        <button
          type="button"
          onClick={() => startTransition(() => check(orderId))}
          disabled={isPending}
          className="flex w-full items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium text-foreground hover:bg-muted disabled:opacity-60"
        >
          <RefreshCw className="w-4 h-4" /> Saya sudah bayar, cek status
        </button>
      )}
    </div>
  )
}

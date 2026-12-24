'use client'
import { useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Banknote, Loader2, Settings } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { BankAccount } from '@/lib/bank-transfer.shared'
import { useAlert } from '@/presentation/components/ui/AlertProvider'
import { requestPayoutAction } from './_actions/payout.actions'

const rupiah = (n: number) => `Rp ${n.toLocaleString('id-ID')}`

export function PayoutForm({ available, minimum, pending, accounts }: { available: number; minimum: number; pending: boolean; accounts: BankAccount[] }) {
  const router = useRouter()
  const { showAlert } = useAlert()
  const [amount, setAmount] = useState('')
  const [number, setNumber] = useState(accounts[0]?.number ?? '')
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()

  if (pending) return <p className="text-sm text-muted-foreground">Pencairan Anda sedang diproses AA Printech. Anda bisa mengajukan lagi setelah selesai.</p>
  if (!accounts.length) {
    return (
      <div className="space-y-3 text-sm">
        <p className="text-muted-foreground">Isi rekening tujuan dulu supaya saldo bisa ditransfer ke Anda.</p>
        <Link href="/dashboard/settings" className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground hover:opacity-90"><Settings className="size-4" /> Isi rekening</Link>
      </div>
    )
  }
  if (available < minimum) return <p className="text-sm text-muted-foreground">Saldo bisa dicairkan mulai {rupiah(minimum)}. Komisi masuk setelah pembayaran pelanggan Anda lunas.</p>

  const account = accounts.find((a) => a.number === number) ?? accounts[0]
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const value = Number(amount)
    if (value < minimum) return setError(`Pencairan minimal ${rupiah(minimum)}.`)
    if (value > available) return setError(`Saldo Anda ${rupiah(available)}.`)
    showAlert('Ajukan pencairan?', `${rupiah(value)} akan ditransfer ke ${account.bank} ${account.number} a.n. ${account.holder}.`, 'confirm', () =>
      startTransition(async () => {
        const res = await requestPayoutAction(value, account.number).catch(() => ({ success: false as const, error: 'Periksa koneksi internet, lalu coba lagi.' }))
        if (!res.success) return setError(res.error)
        router.refresh()
      }))
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="payout-amount">Jumlah</Label>
        <div className="flex gap-2">
          <Input id="payout-amount" inputMode="numeric" autoComplete="off" placeholder={`Minimal ${rupiah(minimum)}`} aria-invalid={Boolean(error)}
            value={amount ? rupiah(Number(amount)) : ''} onChange={(e) => setAmount(e.target.value.replace(/\D/g, '').slice(0, 9))} />
          <Button type="button" variant="outline" onClick={() => setAmount(String(available))}>Semua saldo</Button>
        </div>
      </div>
      <fieldset className="space-y-2">
        <legend className="mb-1.5 text-sm font-medium">Rekening tujuan</legend>
        {accounts.map((a) => (
          <label key={a.number} className="flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-sm has-checked:border-primary">
            <input type="radio" name="account" checked={a.number === account.number} onChange={() => setNumber(a.number)} className="size-4 accent-(--primary)" />
            <span className="min-w-0"><span className="font-semibold">{a.bank}</span> {a.number}<span className="block text-xs text-muted-foreground">a.n. {a.holder}</span></span>
          </label>
        ))}
      </fieldset>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button type="submit" disabled={isPending || !amount}>{isPending ? <Loader2 className="animate-spin" /> : <Banknote />} Ajukan pencairan</Button>
    </form>
  )
}

'use client'
/** WhatsApp toko reseller dan rekening tujuan pencairan saldonya. */
import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Landmark, Loader2, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { MAX_BANK_ACCOUNTS, type BankAccount } from '@/lib/bank-transfer.shared'
import type { ResellerPayment } from '@/lib/reseller-payment'
import { saveResellerPaymentAction } from './_actions/payment.actions'

const EMPTY: BankAccount = { bank: '', number: '', holder: '' }

export function PaymentSettings({ initial }: { initial: ResellerPayment }) {
  const router = useRouter()
  const [whatsapp, setWhatsapp] = useState(initial.whatsapp.replace(/^62/, '0'))
  const [rows, setRows] = useState<BankAccount[]>(initial.accounts.length ? initial.accounts : [EMPTY])
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null)
  const [isPending, startTransition] = useTransition()

  const update = (i: number, field: keyof BankAccount, value: string) => setRows((r) => r.map((row, j) => (j === i ? { ...row, [field]: value } : row)))
  const save = (e: React.FormEvent) => {
    e.preventDefault()
    setResult(null)
    startTransition(async () => {
      const accounts = rows.filter((r) => r.bank.trim() || r.number.trim() || r.holder.trim())
      const res = await saveResellerPaymentAction({ whatsapp, accounts }).catch(() => ({ success: false, error: 'Periksa koneksi internet, lalu coba lagi.' }))
      setResult(res.success ? { ok: true, text: 'Tersimpan.' } : { ok: false, text: res.error ?? 'Gagal menyimpan.' })
      if (res.success) router.refresh()
    })
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <form onSubmit={save} className="grid gap-6 xl:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
          <div className="space-y-4">
            <div>
              <h2 className="flex items-center gap-2 font-semibold text-foreground"><Landmark className="size-4" /> WhatsApp & rekening</h2>
              <p className="mt-1 text-sm text-muted-foreground">Pesanan dari toko masuk ke WhatsApp Anda. Rekening dipakai AA Printech untuk mentransfer pencairan saldo komisi, dan tidak tampil ke pelanggan.</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="pay-whatsapp">WhatsApp untuk pesanan dari toko</Label>
              <Input id="pay-whatsapp" type="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="081234567890" aria-describedby="pay-whatsapp-hint" />
              <p id="pay-whatsapp-hint" className={`text-xs ${initial.whatsapp ? 'text-muted-foreground' : 'font-medium text-amber-700 dark:text-amber-400'}`}>
                {initial.whatsapp ? 'Form pemesanan dari katalog Anda dikirim ke nomor ini.' : 'Belum diisi. Tombol Pesan di katalog baru tampil setelah nomor ini disimpan. Rekening boleh menyusul.'}
              </p>
            </div>
          </div>
          <div className="space-y-3">
            <p className="text-sm font-medium">Rekening pencairan</p>
            {rows.map((row, i) => (
              <div key={i} className="grid grid-cols-[1fr_auto] gap-2 sm:grid-cols-[120px_1fr_1fr_auto] sm:items-center">
                <Input className="max-sm:col-span-2" placeholder="Bank (BCA)" value={row.bank} onChange={(e) => update(i, 'bank', e.target.value)} aria-label={`Nama bank rekening ${i + 1}`} />
                <Input className="max-sm:col-span-2" placeholder="Nomor rekening" inputMode="numeric" value={row.number} onChange={(e) => update(i, 'number', e.target.value)} aria-label={`Nomor rekening ${i + 1}`} />
                <Input placeholder="Atas nama" value={row.holder} onChange={(e) => update(i, 'holder', e.target.value)} aria-label={`Atas nama rekening ${i + 1}`} />
                <Button type="button" variant="ghost" size="sm" onClick={() => setRows((r) => (r.length > 1 ? r.filter((_, j) => j !== i) : [EMPTY]))}><Trash2 /> Hapus</Button>
              </div>
            ))}
            <div className="flex flex-wrap items-center gap-2">
              <Button type="button" variant="outline" size="sm" disabled={rows.length >= MAX_BANK_ACCOUNTS} onClick={() => setRows((r) => [...r, EMPTY])}><Plus /> Tambah rekening</Button>
              <Button type="submit" size="sm" disabled={isPending}>{isPending && <Loader2 className="animate-spin" />} Simpan</Button>
            </div>
            {result && <p role={result.ok ? 'status' : 'alert'} className={`text-sm ${result.ok ? 'text-emerald-700 dark:text-emerald-400' : 'text-destructive'}`}>{result.text}</p>}
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

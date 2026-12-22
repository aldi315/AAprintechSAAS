'use client'
import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Landmark, Loader2, Plus, Trash2 } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useAlert } from '@/presentation/components/ui/AlertProvider'
import { MAX_BANK_ACCOUNTS, type BankAccount } from '@/lib/bank-transfer.shared'
import { saveBankAccountsAction } from '../_actions/bank.actions'

const EMPTY: BankAccount = { bank: '', number: '', holder: '' }

export function BankAccountsSettings({ initial }: { initial: BankAccount[] }) {
  const router = useRouter()
  const { showAlert } = useAlert()
  const [rows, setRows] = useState<BankAccount[]>(initial.length ? initial : [EMPTY])
  const [isPending, startTransition] = useTransition()

  const update = (i: number, field: keyof BankAccount, value: string) =>
    setRows((r) => r.map((row, j) => (j === i ? { ...row, [field]: value } : row)))

  const save = () => {
    // Baris yang kosong semua diabaikan
    const accounts = rows.filter((r) => r.bank.trim() || r.number.trim() || r.holder.trim())
    startTransition(async () => {
      const res = await saveBankAccountsAction(accounts)
      if (!res.success) {
        showAlert('Gagal', res.error ?? 'Rekening gagal disimpan.', 'error')
        return
      }
      showAlert(
        'Tersimpan',
        accounts.length ? 'Rekening tampil di halaman pembayaran.' : 'Semua rekening dihapus. Pembayaran transfer dinonaktifkan.',
        'success',
      )
      router.refresh()
    })
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center gap-3">
        <div className="p-2 bg-primary/10 rounded-lg">
          <Landmark className="w-5 h-5 text-primary" />
        </div>
        <div className="space-y-1">
          <CardTitle className="text-base">Rekening Transfer Bank</CardTitle>
          <CardDescription className="text-xs">
            Ditampilkan di halaman pembayaran. Pelanggan transfer ke salah satu rekening ini lalu mengunggah bukti transfer untuk Anda periksa.
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {rows.map((row, i) => (
          <div key={i} className="grid gap-2 sm:grid-cols-[120px_1fr_1fr_auto] sm:items-center">
            <Input placeholder="Bank (BCA)" value={row.bank} onChange={(e) => update(i, 'bank', e.target.value)} aria-label="Nama bank" />
            <Input placeholder="Nomor rekening" inputMode="numeric" value={row.number} onChange={(e) => update(i, 'number', e.target.value)} aria-label="Nomor rekening" />
            <Input placeholder="Atas nama" value={row.holder} onChange={(e) => update(i, 'holder', e.target.value)} aria-label="Atas nama" />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              title="Hapus rekening"
              onClick={() => setRows((r) => (r.length > 1 ? r.filter((_, j) => j !== i) : [EMPTY]))}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        ))}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={rows.length >= MAX_BANK_ACCOUNTS}
            onClick={() => setRows((r) => [...r, EMPTY])}
          >
            <Plus className="w-4 h-4" /> Tambah rekening
          </Button>
          <Button type="button" size="sm" onClick={save} disabled={isPending}>
            {isPending && <Loader2 className="w-4 h-4 animate-spin" />} Simpan rekening
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, MessageCircle, Plus, Trash2 } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useAlert } from '@/presentation/components/ui/AlertProvider'
import { MAX_CONTACTS, type WhatsappContact } from '@/lib/contacts.shared'
import { saveContactsAction } from '../_actions/contacts.actions'

const EMPTY: WhatsappContact = { name: '', number: '' }

export function ContactsSettings({ initial }: { initial: WhatsappContact[] }) {
  const router = useRouter()
  const { showAlert } = useAlert()
  const [rows, setRows] = useState<WhatsappContact[]>(initial.length ? initial : [EMPTY])
  const [isPending, startTransition] = useTransition()

  const update = (i: number, field: keyof WhatsappContact, value: string) =>
    setRows((r) => r.map((row, j) => (j === i ? { ...row, [field]: value } : row)))

  const save = () => {
    // Baris yang kosong semua diabaikan
    const contacts = rows.filter((r) => r.name.trim() || r.number.trim())
    startTransition(async () => {
      const res = await saveContactsAction(contacts).catch(() => ({ success: false, error: undefined }))
      if (!res.success) {
        showAlert('Gagal', res.error ?? 'Nomor gagal disimpan.', 'error')
        return
      }
      showAlert('Tersimpan', contacts.length ? 'Tombol WhatsApp sudah memakai nomor ini.' : 'Semua nomor dihapus. Tombol WhatsApp disembunyikan.', 'success')
      router.refresh()
    })
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center gap-3">
        <div className="p-2 bg-emerald-500/10 rounded-lg"><MessageCircle className="w-5 h-5 text-emerald-600" /></div>
        <div className="space-y-1">
          <CardTitle className="text-base">WhatsApp Admin</CardTitle>
          <CardDescription className="text-xs">
            Untuk tombol &quot;Hubungi admin&quot; di bagian bawah menu samping dashboard pelanggan dan reseller. Bila nomornya lebih dari satu, daftar nomornya muncul saat tombol diklik. Nomor pertama juga dipakai di halaman syarat dan privasi.
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {rows.map((row, i) => (
          <div key={i} className="grid grid-cols-[1fr_auto] gap-2 sm:grid-cols-[1fr_1fr_auto] sm:items-center">
            <Input className="max-sm:col-span-2" placeholder="Nama, mis. Admin Penjualan" value={row.name} onChange={(e) => update(i, 'name', e.target.value)} aria-label="Nama kontak" />
            <Input placeholder="081234567890" inputMode="tel" value={row.number} onChange={(e) => update(i, 'number', e.target.value)} aria-label="Nomor WhatsApp" />
            <Button type="button" variant="ghost" size="icon" title="Hapus nomor" onClick={() => setRows((r) => (r.length > 1 ? r.filter((_, j) => j !== i) : [EMPTY]))}>
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        ))}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <Button type="button" variant="outline" size="sm" disabled={rows.length >= MAX_CONTACTS} onClick={() => setRows((r) => [...r, EMPTY])}>
            <Plus className="w-4 h-4" /> Tambah nomor
          </Button>
          <Button type="button" size="sm" onClick={save} disabled={isPending}>
            {isPending && <Loader2 className="w-4 h-4 animate-spin" />} Simpan nomor
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

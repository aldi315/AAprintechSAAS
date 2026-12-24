'use client'
import { useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { createCustomerAction } from './_actions/customer.actions'

const empty = { name: '', email: '', phone: '', password: '' }

/** `order`: dibuka dari pesanan toko, jadi nama dan nomornya sudah terisi */
export function AddCustomerForm({ order }: { order?: { name: string; phone: string } }) {
  const router = useRouter()
  const [form, setForm] = useState({ ...empty, ...order })
  const [error, setError] = useState('')
  const [done, setDone] = useState('')
  const [isPending, startTransition] = useTransition()

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setDone('')
    startTransition(async () => {
      const res = await createCustomerAction(form)
      if (!res.success) {
        setError(res.error ?? 'Pelanggan gagal ditambahkan.')
        return
      }
      setDone(`Akun ${form.name} dibuat. Bagikan email dan password ini ke pelanggan untuk login.`)
      setForm(empty)
      router.refresh()
    })
  }

  return (
    <form onSubmit={submit} className="space-y-4 p-5">
      <div className="space-y-2">
        <Label htmlFor="customer-name">Nama pelanggan</Label>
        <Input id="customer-name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="customer-email">Email</Label>
        <Input id="customer-email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="customer-phone">Nomor WhatsApp</Label>
        <Input
          id="customer-phone"
          type="tel"
          inputMode="tel"
          autoComplete="off"
          required
          placeholder="081234567890"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="customer-password">Password awal</Label>
        <Input
          id="customer-password"
          type="text"
          autoComplete="off"
          required
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          aria-describedby="customer-password-hint"
        />
        <p id="customer-password-hint" className="text-xs text-muted-foreground">
          Minimal 8 karakter, dengan 1 huruf kapital dan 1 angka.
        </p>
      </div>

      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {done && (
        <p role="status" className="text-sm text-emerald-700 dark:text-emerald-400">
          {done} {order && <Link href="/dashboard/orders" className="font-semibold underline underline-offset-2">Kembali ke pesanan</Link>}
        </p>
      )}

      <Button type="submit" disabled={isPending} className="w-full">
        {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Tambah pelanggan
      </Button>
    </form>
  )
}

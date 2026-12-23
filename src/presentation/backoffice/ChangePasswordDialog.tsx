'use client'
import { useState, useTransition } from 'react'
import { signOut } from 'next-auth/react'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { changePasswordAction } from '@/application/actions/password.actions'

type Field = 'current' | 'next' | 'confirm'
type FormError = { message: string; field?: Field }

export function ChangePasswordDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Ubah password</DialogTitle>
          <DialogDescription>Setelah disimpan, semua perangkat keluar dan Anda perlu masuk lagi.</DialogDescription>
        </DialogHeader>
        {/* Isi form dibuat ulang setiap kali dialog dibuka */}
        <PasswordForm />
      </DialogContent>
    </Dialog>
  )
}

function PasswordForm() {
  const [error, setError] = useState<FormError | null>(null)
  const [pending, startTransition] = useTransition()

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const current = String(data.get('current') ?? '')
    const next = String(data.get('next') ?? '')
    if (next !== String(data.get('confirm') ?? '')) {
      setError({ message: 'Ulangi password baru dengan isi yang sama.', field: 'confirm' })
      return
    }
    setError(null)
    startTransition(async () => {
      try {
        const result = await changePasswordAction({ current, next })
        if (!result.success) {
          setError({ message: result.error, field: result.field })
          return
        }
        await signOut({ callbackUrl: '/login?info=password-diubah' })
      } catch {
        setError({ message: 'Koneksi terputus. Coba lagi.' })
      }
    })
  }

  const field = (name: Field, label: string, autoComplete: string, hint?: string) => (
    <div className="space-y-2">
      <Label htmlFor={`password-${name}`}>{label}</Label>
      <Input
        id={`password-${name}`}
        name={name}
        type="password"
        autoComplete={autoComplete}
        required
        aria-invalid={error?.field === name}
        aria-describedby={hint ? `password-${name}-hint` : undefined}
      />
      {hint && <p id={`password-${name}-hint`} className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  )

  return (
    <form onSubmit={submit} className="space-y-4">
      {field('current', 'Password saat ini', 'current-password')}
      {field('next', 'Password baru', 'new-password', 'Minimal 8 karakter, dengan 1 huruf kapital dan 1 angka.')}
      {field('confirm', 'Ulangi password baru', 'new-password')}
      {error && <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{error.message}</p>}
      <Button type="submit" className="w-full" disabled={pending}>
        {pending && <Loader2 className="mr-2 size-4 animate-spin" />}
        Simpan password
      </Button>
    </form>
  )
}

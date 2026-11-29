'use client'
/**
 * Register Page — pendaftaran pelanggan AA Printech
 */
import { useState } from 'react'
import Link from 'next/link'
import { signIn } from 'next-auth/react'
import { Loader2 } from 'lucide-react'
import { AuthShell, authButtonClass, authInputClass, authLabelClass } from '@/presentation/components/auth/AuthShell'
import type { RegisterCustomerInput } from '@/application/dtos/auth.dto'
import { registerCustomerAction } from './_actions/register.actions'

export default function RegisterPage() {
  const [form, setForm] = useState<RegisterCustomerInput>({ name: '', email: '', password: '' })
  const [error, setError] = useState<{ message: string; field?: keyof RegisterCustomerInput } | null>(null)
  const [loading, setLoading] = useState(false)

  const update = (field: keyof RegisterCustomerInput, value: string) => {
    setForm((f) => ({ ...f, [field]: value }))
    if (error?.field === field) setError(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const result = await registerCustomerAction(form)
    if (!result.success) {
      setError({ message: result.error ?? 'Pendaftaran gagal.', field: result.field })
      setLoading(false)
      return
    }

    const login = await signIn('credentials', { email: form.email, password: form.password, redirect: false })
    window.location.href = login?.error ? '/login' : '/dashboard'
  }

  const invalid = (field: keyof RegisterCustomerInput) => error?.field === field

  return (
    <AuthShell
      title="Buat akun"
      subtitle="Buat dan edit undangan gratis. Bayar sesuai harga template saat undangan siap diterbitkan."
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div className="space-y-2">
          <label htmlFor="name" className={authLabelClass}>Nama lengkap</label>
          <input
            id="name"
            autoComplete="name"
            value={form.name}
            onChange={(e) => update('name', e.target.value)}
            required
            aria-invalid={invalid('name')}
            className={authInputClass}
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="email" className={authLabelClass}>Email</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={(e) => update('email', e.target.value)}
            placeholder="nama@email.com"
            required
            aria-invalid={invalid('email')}
            className={authInputClass}
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="password" className={authLabelClass}>Password</label>
          <input
            id="password"
            type="password"
            autoComplete="new-password"
            value={form.password}
            onChange={(e) => update('password', e.target.value)}
            required
            aria-invalid={invalid('password')}
            aria-describedby="password-hint"
            className={authInputClass}
          />
          <p id="password-hint" className="text-xs text-[#7A6A50]">
            Minimal 8 karakter, dengan 1 huruf kapital dan 1 angka.
          </p>
        </div>

        {error && (
          <p role="alert" className="rounded-xl bg-[#FBE9E4] px-4 py-3 text-sm text-[#8E2F1E]">
            {error.message}
          </p>
        )}

        <button type="submit" disabled={loading} className={`${authButtonClass} mt-2`}>
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Membuat akun...
            </>
          ) : (
            'Buat akun'
          )}
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-[#6B5A40]">
        Sudah punya akun?{' '}
        <Link href="/login" className="font-semibold text-[#3A2508] underline decoration-[#E2B21C] decoration-2 underline-offset-4">
          Masuk
        </Link>
      </p>
    </AuthShell>
  )
}

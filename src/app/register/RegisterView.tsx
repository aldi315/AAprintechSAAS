'use client'
/**
 * Register Page — pendaftaran pelanggan AA Printech
 */
import { useState } from 'react'
import Link from 'next/link'
import { signIn } from 'next-auth/react'
import { Loader2 } from 'lucide-react'
import { AuthShell, authButtonClass, authInputClass, authLabelClass } from '@/presentation/components/auth/AuthShell'
import { GoogleButton } from '@/presentation/components/auth/GoogleButton'
import type { RegisterCustomerInput } from '@/application/dtos/auth.dto'
import { registerResendAction, registerStartAction, registerVerifyAction } from './_actions/register.actions'

export function RegisterView({ google }: { google: boolean }) {
  const [form, setForm] = useState<RegisterCustomerInput>({ name: '', email: '', password: '' })
  const [error, setError] = useState<{ message: string; field?: keyof RegisterCustomerInput | 'code' } | null>(null)
  const [loading, setLoading] = useState(false)
  // Langkah 2: kode OTP sudah dikirim ke email
  const [step, setStep] = useState<'form' | 'code'>('form')
  const [code, setCode] = useState('')
  const [notice, setNotice] = useState('')

  const update = (field: keyof RegisterCustomerInput, value: string) => {
    setForm((f) => ({ ...f, [field]: value }))
    if (error?.field === field) setError(null)
  }

  const finish = async () => {
    const login = await signIn('credentials', { email: form.email, password: form.password, redirect: false })
    window.location.href = login?.error ? '/login' : '/dashboard'
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const result = await registerStartAction(form)
    if (!result.success) {
      setError({ message: result.error ?? 'Pendaftaran gagal.', field: result.field })
      setLoading(false)
      return
    }
    if (!result.needsCode) return finish()

    setStep('code')
    setNotice(`Kode 6 digit sudah dikirim ke ${form.email}. Cek juga folder spam.`)
    setLoading(false)
  }

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    const result = await registerVerifyAction({ ...form, code })
    if (!result.success) {
      setError({ message: result.error ?? 'Verifikasi gagal.', field: result.field })
      setLoading(false)
      return
    }
    await finish()
  }

  const resend = async () => {
    setError(null)
    setNotice('')
    const result = await registerResendAction(form.email)
    if (!result.success) setError({ message: result.error ?? 'Kode gagal dikirim.', field: result.field })
    else setNotice(`Kode baru sudah dikirim ke ${form.email}.`)
  }

  const invalid = (field: keyof RegisterCustomerInput | 'code') => error?.field === field

  if (step === 'code') {
    return (
      <AuthShell title="Verifikasi email" subtitle={notice || `Masukkan kode yang kami kirim ke ${form.email}.`}>
        <form onSubmit={handleVerify} className="space-y-5" noValidate>
          <div className="space-y-2">
            <label htmlFor="code" className={authLabelClass}>Kode verifikasi</label>
            <input
              id="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              onChange={(e) => { setCode(e.target.value.replace(/\D/g, '').slice(0, 6)); if (error) setError(null) }}
              placeholder="••••••"
              required
              autoFocus
              aria-invalid={invalid('code')}
              className={`${authInputClass} text-center font-mono text-2xl tracking-[0.5em]`}
            />
            <p className="text-xs text-[#7A6A50]">Kode berlaku 10 menit.</p>
          </div>

          {error && (
            <p role="alert" className="rounded-xl bg-[#FBE9E4] px-4 py-3 text-sm text-[#8E2F1E]">
              {error.message}
            </p>
          )}

          <button type="submit" disabled={loading || code.length !== 6} className={`${authButtonClass} mt-2`}>
            {loading ? (<><Loader2 className="h-4 w-4 animate-spin" />Memverifikasi...</>) : 'Verifikasi & buat akun'}
          </button>
        </form>

        <div className="mt-6 flex items-center justify-between text-sm text-[#6B5A40]">
          <button type="button" onClick={() => { setStep('form'); setCode(''); setError(null) }} className="underline underline-offset-4">
            Ubah email
          </button>
          <button type="button" onClick={resend} className="font-semibold text-[#3A2508] underline decoration-[#E2B21C] decoration-2 underline-offset-4">
            Kirim ulang kode
          </button>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      title="Buat akun"
      subtitle="Buat dan edit undangan gratis. Bayar sesuai harga template saat undangan siap diterbitkan."
    >
      {google && <GoogleButton label="Daftar dengan Google" />}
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
              Memproses...
            </>
          ) : (
            'Lanjut'
          )}
        </button>
      </form>

      <p className="mt-4 text-center text-xs text-[#7A6A50]">
        Dengan mendaftar, Anda menyetujui{' '}
        <Link href="/syarat-ketentuan" className="underline underline-offset-4 hover:text-[#3A2508]">Syarat dan ketentuan</Link>{' '}
        serta{' '}
        <Link href="/kebijakan-privasi" className="underline underline-offset-4 hover:text-[#3A2508]">Kebijakan privasi</Link>.
      </p>

      <p className="mt-8 text-center text-sm text-[#6B5A40]">
        Sudah punya akun?{' '}
        <Link href="/login" className="font-semibold text-[#3A2508] underline decoration-[#E2B21C] decoration-2 underline-offset-4">
          Masuk
        </Link>
      </p>
    </AuthShell>
  )
}

'use client'
/**
 * Lupa password — kode OTP dikirim ke email, lalu atur password baru.
 */
import { useState } from 'react'
import Link from 'next/link'
import { Loader2 } from 'lucide-react'
import { AuthShell, authButtonClass, authInputClass, authLabelClass } from '@/presentation/components/auth/AuthShell'
import { requestResetAction, resetPasswordAction } from './_actions/reset.actions'

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<'email' | 'code' | 'done'>('email')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [notRegistered, setNotRegistered] = useState(false)
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(false)

  const request = async (e?: React.FormEvent) => {
    e?.preventDefault()
    setError('')
    setNotRegistered(false)
    setLoading(true)
    const res = await requestResetAction(email)
    setLoading(false)
    if (!res.success) { setError(res.error); setNotRegistered(!!res.notRegistered); return }
    setStep('code')
    setNotice(`Kode 6 digit sudah dikirim ke ${email.trim()}. Cek juga folder spam.`)
  }

  const reset = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const res = await resetPasswordAction({ email, code, password })
    setLoading(false)
    if (!res.success) { setError(res.error); return }
    setStep('done')
  }

  const errorBox = error && (
    <p role="alert" className="rounded-xl bg-[#FBE9E4] px-4 py-3 text-sm text-[#8E2F1E]">
      {error}
      {notRegistered && <> Belum punya akun? <Link href="/register" className="font-semibold underline">Daftar di sini</Link>.</>}
    </p>
  )

  if (step === 'done') {
    return (
      <AuthShell title="Password diperbarui" subtitle="Silakan masuk dengan password baru Anda.">
        <Link href="/login" className={`${authButtonClass} mt-2`}>Masuk</Link>
      </AuthShell>
    )
  }

  if (step === 'code') {
    return (
      <AuthShell title="Atur password baru" subtitle={notice}>
        <form onSubmit={reset} className="space-y-5" noValidate>
          <div className="space-y-2">
            <label htmlFor="code" className={authLabelClass}>Kode verifikasi</label>
            <input
              id="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="••••••"
              required
              autoFocus
              className={`${authInputClass} text-center font-mono text-2xl tracking-[0.5em]`}
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="password" className={authLabelClass}>Password baru</label>
            <input
              id="password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className={authInputClass}
            />
            <p className="text-xs text-[#7A6A50]">Minimal 8 karakter, dengan 1 huruf kapital dan 1 angka.</p>
          </div>
          {errorBox}
          <button type="submit" disabled={loading || code.length !== 6 || !password} className={`${authButtonClass} mt-2`}>
            {loading ? (<><Loader2 className="h-4 w-4 animate-spin" />Menyimpan...</>) : 'Simpan password baru'}
          </button>
        </form>
        <div className="mt-6 flex items-center justify-between text-sm text-[#6B5A40]">
          <button type="button" onClick={() => { setStep('email'); setError('') }} className="underline underline-offset-4">Ubah email</button>
          <button type="button" onClick={() => request()} className="font-semibold text-[#3A2508] underline decoration-[#E2B21C] decoration-2 underline-offset-4">
            Kirim ulang kode
          </button>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell title="Lupa password" subtitle="Masukkan email akun Anda. Kami kirim kode untuk mengatur ulang password.">
      <form onSubmit={request} className="space-y-5" noValidate>
        <div className="space-y-2">
          <label htmlFor="email" className={authLabelClass}>Email</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@email.com"
            required
            className={authInputClass}
          />
        </div>
        {errorBox}
        <button type="submit" disabled={loading || !email} className={`${authButtonClass} mt-2`}>
          {loading ? (<><Loader2 className="h-4 w-4 animate-spin" />Mengirim...</>) : 'Kirim kode'}
        </button>
      </form>
      <p className="mt-8 text-center text-sm text-[#6B5A40]">
        Ingat password?{' '}
        <Link href="/login" className="font-semibold text-[#3A2508] underline decoration-[#E2B21C] decoration-2 underline-offset-4">Masuk</Link>
      </p>
    </AuthShell>
  )
}

'use client'
/**
 * Login Page
 */
import { useState, Suspense } from 'react'
import Link from 'next/link'
import { signIn } from 'next-auth/react'
import { useSearchParams } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { AuthShell, authButtonClass, authInputClass, authLabelClass } from '@/presentation/components/auth/AuthShell'
import { GoogleButton } from '@/presentation/components/auth/GoogleButton'

/** Hanya path internal ("/..."), bukan "//host" atau URL luar — mencegah open redirect */
function safeCallbackUrl(value: string | null): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) return ''
  return value
}

/** Alasan gagal masuk dengan Google; dikirim NextAuth lewat ?error= */
function oauthError(code: string | null): string {
  if (!code) return ''
  if (code === 'google-email') return 'Email akun Google ini belum terverifikasi. Masuk dengan email dan password.'
  if (code === 'google-akun') return 'Akun dengan email ini sudah tidak aktif. Hubungi admin AA Printech.'
  return 'Masuk dengan Google dibatalkan atau gagal. Silakan coba lagi.'
}

function LoginForm({ google }: { google: boolean }) {
  const searchParams = useSearchParams()
  const callbackUrl = safeCallbackUrl(searchParams.get('callbackUrl')) || '/dashboard'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(() => oauthError(searchParams.get('error')))
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const result = await signIn('credentials', {
      email,
      password,
      redirect: false,
    })

    if (result?.error) {
      setError(
        result.error === 'TOO_MANY_ATTEMPTS'
          ? 'Terlalu banyak percobaan masuk. Coba lagi dalam 15 menit.'
          : result.error === 'ACCOUNT_DISABLED'
          ? 'Akun ini dinonaktifkan. Hubungi admin AA Printech.'
          : 'Email atau password salah. Periksa lagi lalu coba masuk kembali.',
      )
      setLoading(false)
      return
    }

    // Tanpa callbackUrl khusus, biarkan proxy mengarahkan sesuai role
    if (callbackUrl === '/dashboard') {
      window.location.href = '/login'
    } else {
      window.location.href = callbackUrl
    }
  }

  return (
    <>
    {google && (
      // /login lalu diarahkan proxy sesuai peran
      <GoogleButton label="Masuk dengan Google" callbackUrl={callbackUrl === '/dashboard' ? '/login' : callbackUrl} />
    )}
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {searchParams.get('info') === 'password-diubah' && !error && (
        <p role="status" className="rounded-xl bg-[#EAF3E3] px-4 py-3 text-sm text-[#35591F]">
          Password berhasil diubah. Silakan masuk dengan password baru.
        </p>
      )}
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
          aria-invalid={!!error}
          className={authInputClass}
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-baseline justify-between">
          <label htmlFor="password" className={authLabelClass}>Password</label>
          <Link href="/lupa-password" className="text-xs font-medium text-[#6B5A40] underline underline-offset-4 hover:text-[#3A2508]">
            Lupa password?
          </Link>
        </div>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          aria-invalid={!!error}
          className={authInputClass}
        />
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-[#FBE9E4] px-4 py-3 text-sm text-[#8E2F1E]">
          {error}
        </p>
      )}

      <button type="submit" disabled={loading} className={`${authButtonClass} mt-2`}>
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Masuk...
          </>
        ) : (
          'Masuk'
        )}
      </button>
    </form>
    </>
  )
}

export function LoginView({ google }: { google: boolean }) {
  return (
    <AuthShell title="Masuk ke akun Anda" subtitle="Lanjutkan mengelola undangan dan daftar tamu.">
      <Suspense
        fallback={
          <div className="flex items-center justify-center gap-2 py-8 text-sm text-[#6B5A40]">
            <Loader2 className="h-4 w-4 animate-spin" />
            Memuat form...
          </div>
        }
      >
        <LoginForm google={google} />
      </Suspense>

      <p className="mt-8 text-center text-sm text-[#6B5A40]">
        Belum punya akun?{' '}
        <Link href="/register" className="font-semibold text-[#3A2508] underline decoration-[#E2B21C] decoration-2 underline-offset-4">
          Daftar
        </Link>
      </p>
    </AuthShell>
  )
}

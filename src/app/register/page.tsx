'use client'
/**
 * Register Page — pendaftaran member (trial 1 hari)
 */
import { useState } from 'react'
import Link from 'next/link'
import { signIn } from 'next-auth/react'
import { Loader2 } from 'lucide-react'
import { AuthShell, authButtonClass, authInputClass, authLabelClass } from '@/presentation/components/auth/AuthShell'
import { slugify } from '@/presentation/components/landing/InvitationPreview'
import type { RegisterResellerInput } from '@/application/dtos/auth.dto'
import { registerResellerAction } from './_actions/register.actions'

const ROOT_DOMAIN = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'aaprintech.com'

export default function RegisterPage() {
  const [form, setForm] = useState<RegisterResellerInput>({
    name: '',
    email: '',
    password: '',
    businessName: '',
    slug: '',
  })
  const [slugEdited, setSlugEdited] = useState(false)
  const [error, setError] = useState<{ message: string; field?: keyof RegisterResellerInput } | null>(null)
  const [loading, setLoading] = useState(false)

  const update = (field: keyof RegisterResellerInput, value: string) => {
    setForm((f) => {
      const next = { ...f, [field]: value }
      // Alamat mengikuti nama bisnis sampai pengguna mengubahnya sendiri
      if (field === 'businessName' && !slugEdited) next.slug = slugify(value)
      return next
    })
    if (error?.field === field) setError(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const result = await registerResellerAction(form)
    if (!result.success) {
      setError({ message: result.error ?? 'Pendaftaran gagal.', field: result.field })
      setLoading(false)
      return
    }

    const login = await signIn('credentials', { email: form.email, password: form.password, redirect: false })
    window.location.href = login?.error ? '/login' : '/dashboard'
  }

  const invalid = (field: keyof RegisterResellerInput) => error?.field === field

  return (
    <AuthShell
      title="Buat akun"
      subtitle="Atur domain undangan Anda sendiri dan coba semua fitur gratis selama 1 hari."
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

        <div className="space-y-2 border-t border-[#3A2508]/10 pt-5">
          <label htmlFor="businessName" className={authLabelClass}>Nama bisnis</label>
          <input
            id="businessName"
            autoComplete="organization"
            value={form.businessName}
            onChange={(e) => update('businessName', e.target.value)}
            placeholder="Studio Kirana"
            required
            aria-invalid={invalid('businessName')}
            className={authInputClass}
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="slug" className={authLabelClass}>Alamat undangan</label>
          <div
            className={`flex items-center overflow-hidden rounded-xl border bg-white transition focus-within:border-[#A6720F] focus-within:ring-2 focus-within:ring-[#E2B21C]/30 ${
              invalid('slug') ? 'border-[#B4412B]' : 'border-[#3A2508]/20'
            }`}
          >
            <input
              id="slug"
              value={form.slug}
              onChange={(e) => {
                setSlugEdited(true)
                update('slug', e.target.value.toLowerCase())
              }}
              placeholder="studio-kirana"
              required
              aria-invalid={invalid('slug')}
              className="min-w-0 flex-1 bg-transparent px-4 py-3 text-[15px] text-[#22180A] placeholder:text-[#9A8A6E] outline-none"
            />
            <span className="shrink-0 pr-4 text-sm text-[#7A6A50]">.{ROOT_DOMAIN}</span>
          </div>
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

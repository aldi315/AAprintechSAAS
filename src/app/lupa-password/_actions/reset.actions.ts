'use server'
/**
 * Server Actions — Lupa password lewat kode OTP email.
 *
 * Langkah 1 memberi tahu bila email belum terdaftar (halaman daftar juga sudah
 * memberi tahu bila email dipakai). Permintaan dibatasi per IP agar tidak dipakai
 * menebak banyak email.
 */
import { headers } from 'next/headers'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { passwordService } from '@/infrastructure/auth/password.service'
import { forgetAccount } from '@/infrastructure/auth/authOptions'
import { PasswordSchema } from '@/application/dtos/auth.dto'
import { mailerConfigured } from '@/lib/mailer'
import { clientIp, takeAttempt } from '@/lib/rate-limit'
import { issueOtp, verifyOtp, OtpError } from '@/lib/email-otp'
import { recordActivity } from '@/lib/activity-record'

type Result = { success: true } | { success: false; error: string; field?: 'email' | 'code' | 'password'; notRegistered?: true }

const EmailSchema = z.string().trim().toLowerCase().email('Format email tidak valid.')

export async function requestResetAction(emailRaw: string): Promise<Result> {
  const parsed = EmailSchema.safeParse(emailRaw)
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message, field: 'email' }
  if (!mailerConfigured()) return { success: false, error: 'Fitur lupa password belum aktif. Hubungi admin AA Printech.' }

  const ip = clientIp((await headers()).get('x-forwarded-for'))
  if (!takeAttempt([{ key: `reset:${ip}`, max: 10 }])) {
    return { success: false, error: 'Terlalu banyak permintaan. Coba lagi dalam 15 menit.' }
  }

  const email = parsed.data
  // findFirst menyaring akun terhapus. Akun Google tanpa password boleh membuat password di sini
  const user = await prisma.user.findFirst({ where: { email }, select: { id: true, disabledAt: true } })
  if (!user) {
    return { success: false, error: 'Email ini belum terdaftar. Periksa lagi penulisannya.', field: 'email', notRegistered: true }
  }
  if (user.disabledAt) return { success: false, error: 'Akun ini dinonaktifkan. Hubungi admin AA Printech.', field: 'email' }

  try {
    await issueOtp(email, 'reset')
  } catch (err) {
    if (err instanceof OtpError) return { success: false, error: err.message }
    console.error('[requestResetAction]', err)
    return { success: false, error: 'Kode gagal dikirim karena gangguan server.' }
  }
  return { success: true }
}

export async function resetPasswordAction(input: { email: string; code: string; password: string }): Promise<Result> {
  const email = EmailSchema.safeParse(input.email)
  if (!email.success) return { success: false, error: 'Format email tidak valid.', field: 'email' }
  const password = PasswordSchema.safeParse(input.password)
  if (!password.success) return { success: false, error: password.error.issues[0].message, field: 'password' }

  try {
    await verifyOtp(email.data, 'reset', input.code)
  } catch (err) {
    if (err instanceof OtpError) return { success: false, error: err.message, field: 'code' }
    console.error('[resetPasswordAction]', err)
    return { success: false, error: 'Gagal memeriksa kode karena gangguan server.' }
  }

  const user = await prisma.user.findFirst({ where: { email: email.data }, select: { id: true, name: true, email: true, role: true, tenantId: true } })
  if (!user) return { success: false, error: 'Akun tidak ditemukan.' }
  // Kode yang benar juga membuktikan email ini milik pengguna
  await prisma.user.update({
    where: { id: user.id },
    data: { password: await passwordService.hash(password.data), emailVerifiedAt: new Date() },
  })
  forgetAccount(user.id)
  await recordActivity({ ...user, resellerId: user.tenantId }, 'auth.password-reset')
  return { success: true }
}

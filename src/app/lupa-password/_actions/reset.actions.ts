'use server'
/**
 * Server Actions — Lupa password lewat kode OTP email.
 *
 * Langkah 1 selalu menjawab "kode dikirim bila email terdaftar" supaya halaman ini
 * tidak bisa dipakai untuk menebak email siapa saja yang terdaftar.
 */
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { passwordService } from '@/infrastructure/auth/password.service'
import { forgetAccount } from '@/infrastructure/auth/authOptions'
import { PasswordSchema } from '@/application/dtos/auth.dto'
import { mailerConfigured } from '@/lib/mailer'
import { issueOtp, verifyOtp, OtpError } from '@/lib/email-otp'

type Result = { success: true } | { success: false; error: string; field?: 'email' | 'code' | 'password' }

const EmailSchema = z.string().trim().toLowerCase().email('Format email tidak valid.')

export async function requestResetAction(emailRaw: string): Promise<Result> {
  const parsed = EmailSchema.safeParse(emailRaw)
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message, field: 'email' }
  if (!mailerConfigured()) return { success: false, error: 'Fitur lupa password belum aktif. Hubungi admin AA Printech.' }

  const email = parsed.data
  // findFirst menyaring akun terhapus; akun tanpa password (OAuth) tidak bisa direset di sini
  const user = await (prisma as any).user.findFirst({ where: { email }, select: { id: true, password: true } })
  if (!user?.password) return { success: true }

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

  const user = await (prisma as any).user.findFirst({ where: { email: email.data }, select: { id: true } })
  if (!user) return { success: false, error: 'Akun tidak ditemukan.' }
  await (prisma as any).user.update({ where: { id: user.id }, data: { password: await passwordService.hash(password.data) } })
  forgetAccount(user.id)
  return { success: true }
}

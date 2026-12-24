'use server'
/**
 * Server Actions — Pendaftaran pelanggan (publik) → pelanggan AA Printech
 *
 * Dua langkah: (1) cek data & kirim kode OTP ke email, (2) cocokkan kode lalu buat akun.
 * Akun baru dibuat setelah email terbukti milik pendaftar. Password tidak disimpan di
 * antara kedua langkah — browser mengirimnya lagi bersama kode.
 * Bila SMTP belum dikonfigurasi, pendaftaran langsung jadi (tanpa OTP) seperti sebelumnya.
 */
import { ZodError } from 'zod'
import { registerCustomerUseCase } from '@/infrastructure/auth/auth.container'
import { authRepository } from '@/infrastructure/repositories/auth.repository'
import { AuthError, EmailAlreadyTakenError } from '@/core/errors/auth.errors'
import { RegisterCustomerInputSchema, type RegisterCustomerInput } from '@/application/dtos/auth.dto'
import { mailerConfigured } from '@/lib/mailer'
import { notifyAdmin } from '@/lib/telegram'
import { issueOtp, verifyOtp, OtpError } from '@/lib/email-otp'
import { recordActivity } from '@/lib/activity-record'
import { prisma } from '@/lib/prisma'

interface ActionResult {
  success: boolean
  error?: string
  field?: keyof RegisterCustomerInput | 'code'
  /** true: kode sudah dikirim, tampilkan langkah verifikasi */
  needsCode?: boolean
}

async function createAccount(data: RegisterCustomerInput, emailVerified: boolean) {
  await registerCustomerUseCase.execute(data, undefined, emailVerified)
  notifyAdmin('👤 Pelanggan baru mendaftar', [`Nama: ${data.name}`, `Email: ${data.email}`, data.phone && `WhatsApp: ${data.phone}`], '/admin/users')
  const user = await prisma.user.findFirst({ where: { email: data.email }, select: { id: true, name: true, email: true, role: true, tenantId: true } }).catch(() => null)
  if (user) await recordActivity({ ...user, resellerId: user.tenantId }, 'auth.registered', emailVerified ? 'Email terverifikasi' : '')
}

function toResult(err: unknown, where: string): ActionResult {
  if (err instanceof ZodError) {
    const issue = err.issues[0]
    return { success: false, error: issue?.message ?? 'Data tidak valid.', field: issue?.path[0] as keyof RegisterCustomerInput | undefined }
  }
  if (err instanceof OtpError) return { success: false, error: err.message, field: 'code' }
  if (err instanceof AuthError) {
    return { success: false, error: err.message, field: err.code === 'EMAIL_TAKEN' ? 'email' : undefined }
  }
  console.error(`[${where}]`, err)
  return { success: false, error: 'Pendaftaran gagal karena gangguan server. Coba lagi beberapa saat lagi.' }
}

/** Langkah 1: validasi data, lalu kirim kode ke email (atau langsung daftar bila email belum aktif) */
export async function registerStartAction(input: RegisterCustomerInput): Promise<ActionResult> {
  try {
    const data = RegisterCustomerInputSchema.parse(input)
    if (!mailerConfigured()) {
      await createAccount(data, false)
      return { success: true, needsCode: false }
    }
    if (await authRepository.isEmailTaken(data.email)) throw new EmailAlreadyTakenError()
    await issueOtp(data.email, 'register')
    return { success: true, needsCode: true }
  } catch (err) {
    const res = toResult(err, 'registerStartAction')
    // Gagal kirim/terlalu sering di langkah 1 ditampilkan sebagai error umum, bukan di kolom kode
    return res.field === 'code' ? { ...res, field: undefined } : res
  }
}

/** Kirim ulang kode */
export async function registerResendAction(email: string): Promise<ActionResult> {
  try {
    const data = RegisterCustomerInputSchema.shape.email.parse(email)
    if (await authRepository.isEmailTaken(data)) throw new EmailAlreadyTakenError()
    await issueOtp(data, 'register')
    return { success: true, needsCode: true }
  } catch (err) {
    return toResult(err, 'registerResendAction')
  }
}

/** Langkah 2: cocokkan kode, lalu buat akun */
export async function registerVerifyAction(input: RegisterCustomerInput & { code: string }): Promise<ActionResult> {
  try {
    const data = RegisterCustomerInputSchema.parse(input)
    await verifyOtp(data.email, 'register', input.code)
    await createAccount(data, true)
    return { success: true }
  } catch (err) {
    return toResult(err, 'registerVerifyAction')
  }
}

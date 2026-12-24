'use server'
/**
 * Server Action — Ubah password akun yang sedang login (semua peran).
 * Setelah berhasil, semua sesi lama akun ini tidak berlaku (lihat authOptions).
 */
import { requireAuth } from '@/lib/session'
import { prisma } from '@/lib/prisma'
import { passwordService } from '@/infrastructure/auth/password.service'
import { forgetAccount } from '@/infrastructure/auth/authOptions'
import { PasswordSchema } from '@/application/dtos/auth.dto'
import { clearAttempts, takeAttempt } from '@/lib/rate-limit'
import { logActivity } from '@/lib/activity'

type Result = { success: true } | { success: false; error: string; field?: 'current' | 'next' }

export async function changePasswordAction(input: { current: string; next: string }): Promise<Result> {
  const session = await requireAuth()

  const current = typeof input?.current === 'string' ? input.current : ''
  if (!current) return { success: false, error: 'Password saat ini wajib diisi.', field: 'current' }
  const next = PasswordSchema.safeParse(input?.next)
  if (!next.success) return { success: false, error: next.error.issues[0].message, field: 'next' }
  if (next.data === current) {
    return { success: false, error: 'Password baru harus berbeda dari password saat ini.', field: 'next' }
  }

  const key = `password:${session.user.id}`
  if (!takeAttempt([{ key, max: 5 }])) {
    return { success: false, error: 'Terlalu banyak percobaan. Coba lagi dalam 15 menit.' }
  }

  try {
    const user = await prisma.user.findFirst({ where: { id: session.user.id }, select: { id: true, password: true } })
    if (!user?.password) {
      return { success: false, error: 'Akun ini belum punya password. Gunakan menu Lupa password di halaman masuk.' }
    }
    if (!(await passwordService.compare(current, user.password))) {
      return { success: false, error: 'Password saat ini salah.', field: 'current' }
    }
    await prisma.user.update({ where: { id: user.id }, data: { password: await passwordService.hash(next.data) } })
    forgetAccount(user.id)
    clearAttempts([key])
    await logActivity('auth.password-changed')
    return { success: true }
  } catch (err) {
    console.error('[changePasswordAction]', err)
    return { success: false, error: 'Password gagal diubah karena gangguan server.' }
  }
}

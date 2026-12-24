/**
 * INFRASTRUCTURE LAYER — Masuk / daftar dengan Google
 *
 * Akun dicocokkan lewat email yang sudah diverifikasi Google. Email yang belum terdaftar
 * dibuatkan akun pelanggan AA Printech (MEMBER) tanpa password, sama seperti /register.
 *
 * Env: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. Kosong = tombol Google tidak tampil.
 */
import { prisma } from '@/lib/prisma'
import { isMaintenanceMode } from '@/lib/maintenance'
import { authRepository } from '@/infrastructure/repositories/auth.repository'
import { notifyAdmin } from '@/lib/telegram'
import type { AuthUser } from '@/core/entities/user.entity'
import { recordActivity } from '@/lib/activity-record'

export const googleLoginEnabled = () => Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET)

export interface GoogleProfile {
  email?: string
  email_verified?: boolean
  name?: string
}

type GoogleAccountResult =
  | { user: AuthUser; password: string | null }
  | { error: 'google-email' | 'google-akun' | 'google-gagal' | 'pemeliharaan' }

export async function resolveGoogleAccount(profile: GoogleProfile): Promise<GoogleAccountResult> {
  const email = profile.email?.trim().toLowerCase()
  // Tanpa verifikasi, siapa pun bisa mengaku memiliki email orang lain
  if (!email || profile.email_verified !== true) return { error: 'google-email' }

  // deletedAt: undefined → akun terhapus ikut dicari, karena emailnya masih terpakai.
  // Pencocokan akhir di sini, sebab "_" pada pencarian insensitive bisa cocok dengan huruf apa pun.
  const candidates = await prisma.user.findMany({
    where: { email: { equals: email, mode: 'insensitive' }, deletedAt: undefined },
    select: { id: true, email: true, password: true, deletedAt: true, disabledAt: true, emailVerifiedAt: true },
  })
  const matches = candidates.filter((u) => u.email.toLowerCase() === email)
  const existing = matches.find((u) => !u.deletedAt)

  if ((!existing && matches.length > 0) || existing?.disabledAt) return { error: 'google-akun' }

  let id = existing?.id
  if (!id) {
    // Pendaftaran ditutup selama Mode Pemeliharaan
    if (await isMaintenanceMode()) return { error: 'pemeliharaan' }
    const tenantId = await authRepository.findPlatformTenantId()
    if (!tenantId) return { error: 'google-gagal' }
    const created = await prisma.user.create({
      data: { name: profile.name?.trim() || email.split('@')[0], email, role: 'MEMBER', tenantId, emailVerifiedAt: new Date() },
      select: { id: true },
    })
    id = created.id
    // Data dari Google tidak diteruskan ke layanan lain; admin melihatnya di dashboard
    notifyAdmin('👤 Pelanggan baru mendaftar lewat Google', [], '/admin/users')
    await recordActivity({ id, name: profile.name?.trim() || email.split('@')[0], email, role: 'MEMBER', resellerId: tenantId }, 'auth.registered', 'Lewat Google')
  } else if (!existing?.emailVerifiedAt) {
    await prisma.user.update({ where: { id }, data: { emailVerifiedAt: new Date() } })
  }

  const user = await authRepository.getAuthUser(id)
  return user ? { user, password: existing?.password ?? null } : { error: 'google-gagal' }
}

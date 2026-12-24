/**
 * INFRASTRUCTURE LAYER — NextAuth v4 Configuration (production-grade)
 *
 * Tenant-aware session: menyimpan resellerId + resellerSlug di JWT
 * agar setiap Server Component bisa tahu context tenant tanpa query DB.
 */
import { createHash } from 'node:crypto'
import type { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import GoogleProvider from 'next-auth/providers/google'
import { googleLoginEnabled, resolveGoogleAccount, type GoogleProfile } from '@/infrastructure/auth/google-account'
import { loginUseCase } from '@/infrastructure/auth/auth.container'
import { authRepository } from '@/infrastructure/repositories/auth.repository'
import { prisma } from '@/lib/prisma'
import { AccountDisabledError, InvalidCredentialsError } from '@/core/errors/auth.errors'
import { clearAttempts, clientIp, refundAttempt, takeAttempt } from '@/lib/rate-limit'
import { recordActivity } from '@/lib/activity-record'

/**
 * Role, status akun & password dicocokkan ulang ke database (hasilnya diingat 60 detik per
 * proses). Cookie JWT tidak selalu bisa ditulis ulang dari Server Component, jadi
 * hasil pemeriksaan disimpan di memori, bukan di token.
 */
const ROLE_RECHECK_MS = 60 * 1000
type Account = { role: string; passwordVersion: string; resellerId: string | null; resellerSlug: string | null } | null
type AccountCache = Map<string, { account: Account; at: number }>
// globalThis: Route Handler & Server Action bisa memuat salinan modul yang berbeda
const shared = globalThis as unknown as { __accountCache?: AccountCache }
const accountCache = (shared.__accountCache ??= new Map())

/** Panggil setelah password, role, toko, atau status aktif akun berubah supaya sesi yang terbuka langsung mengikuti. */
export function forgetAccount(userId: string): void {
  accountCache.delete(userId)
}

/**
 * Sidik password yang disimpan di token. Password diganti → sidik berubah →
 * semua sesi lama (termasuk milik orang yang tahu password lama) tidak berlaku.
 */
const passwordVersionOf = (hash: string | null | undefined) =>
  createHash('sha256').update(hash ?? '').digest('hex').slice(0, 16)

async function currentAccount(userId: string, passwordVersion: unknown): Promise<Account | undefined> {
  const hit = accountCache.get(userId)
  // Sidik berbeda dari ingatan: bisa jadi password baru saja diganti, jadi tanya database lagi
  if (hit && Date.now() - hit.at < ROLE_RECHECK_MS && (!hit.account || hit.account.passwordVersion === passwordVersion)) {
    return hit.account
  }
  try {
    // findFirst otomatis menyaring akun yang sudah dihapus (soft delete)
    const [fresh, user] = await Promise.all([
      prisma.user.findFirst({ where: { id: userId }, select: { password: true, disabledAt: true } }),
      authRepository.getAuthUser(userId),
    ])
    const account = fresh && user && !fresh.disabledAt
      ? { role: user.role, passwordVersion: passwordVersionOf(fresh.password), resellerId: user.resellerId, resellerSlug: user.resellerSlug }
      : null
    accountCache.set(userId, { account, at: Date.now() })
    return account
  } catch (err) {
    // Database sedang gangguan: pakai data token apa adanya
    console.error('[auth] gagal memeriksa ulang akun:', err)
    return undefined
  }
}

// Validasi environment wajib saat startup
if (!process.env.NEXTAUTH_SECRET) {
  throw new Error('[Auth] NEXTAUTH_SECRET tidak ditemukan di environment variables.')
}

export const authOptions: NextAuthOptions = {
  // ─── Session ───────────────────────────────────────────────────────────────
  session: {
    strategy: 'jwt',
    maxAge: 7 * 24 * 60 * 60, // 7 hari
  },

  // ─── Cookie (Production-secure) ────────────────────────────────────────────
  cookies: {
    sessionToken: {
      name:
        process.env.NODE_ENV === 'production'
          ? '__Secure-next-auth.session-token'
          : 'next-auth.session-token',
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production',
      },
    },
  },

  // ─── Providers ─────────────────────────────────────────────────────────────
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials, req) {
        if (!credentials?.email || !credentials?.password) return null

        const email = credentials.email.trim().toLowerCase()
        const ip = clientIp(req?.headers?.['x-forwarded-for'])
        const rules = [
          { key: `login:${email}:${ip}`, max: 5 },
          { key: `login:${email}`, max: 20 },
          { key: `login-ip:${ip}`, max: 50 },
        ]
        // Pesan ini dibaca halaman login lewat result.error
        if (!takeAttempt(rules)) throw new Error('TOO_MANY_ATTEMPTS')

        try {
          const user = await loginUseCase.execute({
            email: credentials.email,
            password: credentials.password,
          })
          const secret = await prisma.user.findFirst({ where: { id: user.id }, select: { password: true } })
          refundAttempt(rules)
          clearAttempts([rules[0].key])
          // Return user — NextAuth akan meneruskan ke jwt callback
          return {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role as 'SUPER_ADMIN' | 'RESELLER' | 'MEMBER',
            resellerId: user.resellerId,
            resellerSlug: user.resellerSlug,
            passwordVersion: passwordVersionOf(secret?.password),
          }
        } catch (err) {
          if (err instanceof AccountDisabledError) {
            refundAttempt(rules)
            throw new Error(err.code)
          }
          // Gangguan server bukan salah pengguna: jangan ikut dihitung
          if (!(err instanceof InvalidCredentialsError)) {
            refundAttempt(rules)
            console.error('[auth] login gagal diproses:', err)
          }
          // Kembalikan null — NextAuth akan tampilkan error "CredentialsSignin"
          return null
        }
      },
    }),
    ...(googleLoginEnabled()
      ? [
          GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
            // Selalu tampilkan pilihan akun; di HP bersama orang bisa memakai akun yang salah
            authorization: { params: { scope: 'openid email profile', prompt: 'select_account' } },
          }),
        ]
      : []),
  ],

  // ─── Callbacks ─────────────────────────────────────────────────────────────
  callbacks: {
    /**
     * signIn: untuk Google, profil diganti dengan akun di database kita
     * (objek user yang sama diteruskan NextAuth ke callback jwt).
     */
    async signIn({ user, account, profile }) {
      if (account?.provider !== 'google') return true
      try {
        const result = await resolveGoogleAccount((profile ?? {}) as GoogleProfile)
        if ('error' in result) return result.error === 'pemeliharaan' ? '/pemeliharaan' : `/login?error=${result.error}`
        // image: null → foto profil Google tidak ikut disimpan di cookie sesi
        Object.assign(user, result.user, { image: null, passwordVersion: passwordVersionOf(result.password) })
        return true
      } catch (err) {
        console.error('[auth] login Google gagal diproses:', err)
        return '/login?error=google-gagal'
      }
    },

    /**
     * jwt: dijalankan saat token dibuat/diperbarui.
     * Persist custom fields ke JWT payload.
     */
    async jwt({ token, user }) {
      if (user) {
        // Saat pertama login, user object tersedia
        token.id = user.id
        token.role = (user as any).role
        token.resellerId = (user as any).resellerId ?? null
        token.resellerSlug = (user as any).resellerSlug ?? null
        token.passwordVersion = user.passwordVersion
        return token
      }

      // Token berlaku 7 hari: akun yang dihapus, diturunkan role-nya, atau diganti
      // password-nya tidak boleh lagi memakai token lama.
      if (token.id) {
        const account = await currentAccount(token.id as string, token.passwordVersion)
        if (account === null || (account && account.passwordVersion !== token.passwordVersion)) token.revoked = true
        else if (account) {
          token.role = account.role as 'SUPER_ADMIN' | 'RESELLER' | 'MEMBER'
          // Ruang kerja harus ikut role: pelanggan yang dijadikan reseller tidak boleh
          // tetap memegang tenant AA Printech, karena reseller melihat semua undangan tenant-nya
          token.resellerId = account.resellerId
          token.resellerSlug = account.resellerSlug
        }
      }
      return token
    },

    /**
     * session: dijalankan saat useSession() / getServerSession() dipanggil.
     * Expose JWT fields ke session object.
     */
    async session({ session, token }) {
      // Akun dihapus, dinonaktifkan, atau password diganti: anggap belum login
      if (token.revoked) return { ...session, user: undefined } as any
      if (session.user) {
        session.user.id = token.id as string
        session.user.role = token.role as 'SUPER_ADMIN' | 'RESELLER' | 'MEMBER'
        session.user.resellerId = (token.resellerId as string | null) ?? null
        session.user.resellerSlug = (token.resellerSlug as string | null) ?? null
      }
      return session
    },
  },

  // ─── Log aktivitas ─────────────────────────────────────────────────────────
  events: {
    signIn: ({ user, account }) => recordActivity(user, 'auth.login', account?.provider === 'google' ? 'Lewat Google' : 'Dengan password'),
    signOut: ({ token }) => (token?.id ? recordActivity(token, 'auth.logout') : undefined),
  },

  // ─── Pages ─────────────────────────────────────────────────────────────────
  pages: {
    signIn: '/login',
    error: '/login', // Error query param: /login?error=CredentialsSignin
  },

  // ─── Debug (dev only) ──────────────────────────────────────────────────────
  debug: process.env.NODE_ENV === 'development',
}

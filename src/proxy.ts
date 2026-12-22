/**
 * Next.js Proxy (dulu "middleware") — Auth Guard
 *
 * Proteksi /admin/* dan /dashboard/* dari akses tanpa login.
 * Toko reseller memakai path (domain.com/<slug-reseller>), bukan subdomain — lihat app/[store].
 *
 * CATATAN: proxy hanya membaca JWT lewat getToken() (ringan, tanpa query database).
 * Pemeriksaan role ke database tetap dilakukan di authOptions / lib/session,
 * karena proxy berjalan di setiap request.
 */
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getToken } from 'next-auth/jwt'

// Route yang wajib login
const PROTECTED_PREFIXES = ['/admin', '/dashboard', '/billing']

// Route yang hanya boleh diakses SUPER_ADMIN
const SUPER_ADMIN_ONLY = ['/admin']

/** '/admin' cocok dengan /admin dan /admin/..., tetapi tidak dengan toko reseller /admin-xyz */
const underPrefix = (pathname: string, prefix: string) =>
  pathname === prefix || pathname.startsWith(`${prefix}/`)

export async function proxy(request: NextRequest) {
  const { nextUrl } = request

  // ─── 1. Auth Guard ────────────────────────────────────────────────────────
  const isProtected = PROTECTED_PREFIXES.some((prefix) => underPrefix(nextUrl.pathname, prefix))

  if (isProtected) {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    })

    // Belum login → redirect ke /login dengan callbackUrl
    if (!token) {
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('callbackUrl', nextUrl.pathname)
      return NextResponse.redirect(loginUrl)
    }

    // Cek SUPER_ADMIN only routes
    const isSuperAdminRoute = SUPER_ADMIN_ONLY.some((prefix) =>
      underPrefix(nextUrl.pathname, prefix),
    )
    if (isSuperAdminRoute && token.role !== 'SUPER_ADMIN') {
      return NextResponse.redirect(new URL('/unauthorized', request.url))
    }
  }

  // ─── 2. Redirect jika sudah login mengakses /login ────────────────────────
  if (nextUrl.pathname === '/login' || nextUrl.pathname === '/register') {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    })
    if (token && !nextUrl.searchParams.has('expired')) {
      const dest = token.role === 'SUPER_ADMIN' ? '/admin' : '/dashboard'
      return NextResponse.redirect(new URL(dest, request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match semua path kecuali:
     * - _next/static, _next/image (Next.js assets)
     * - favicon.ico
     * - api/auth (NextAuth handler — jangan diproteksi middleware)
     */
    '/((?!_next/static|_next/image|favicon.ico|api/auth).*)',
  ],
}

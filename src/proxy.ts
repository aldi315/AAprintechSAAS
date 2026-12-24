/**
 * Next.js Proxy (dulu "middleware") — Auth Guard
 *
 * Proteksi /admin/* dan /dashboard/* dari akses tanpa login.
 * Toko reseller memakai path (domain.com/<slug-reseller>), bukan subdomain — lihat app/[store].
 *
 * CATATAN: proxy hanya membaca JWT lewat getToken() (ringan). Satu-satunya query database
 * adalah status Mode Pemeliharaan, yang disimpan di memori selama 10 detik.
 * Pemeriksaan role ke database tetap dilakukan di authOptions / lib/session,
 * karena proxy berjalan di setiap request.
 */
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getToken } from 'next-auth/jwt'
import { AREA_COOKIE } from '@/lib/admin-area'
import { isMaintenanceMode } from '@/lib/maintenance'

// Route yang wajib login
const PROTECTED_PREFIXES = ['/admin', '/dashboard', '/billing']

// Route yang hanya boleh diakses SUPER_ADMIN
const SUPER_ADMIN_ONLY = ['/admin']

// Ditutup untuk selain SUPER_ADMIN saat Mode Pemeliharaan aktif
const CLOSED_IN_MAINTENANCE = ['/dashboard', '/billing', '/onboarding', '/register', '/form']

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

    // Beranda Super Admin adalah /admin, kecuali ia memilih Toko di header.
    // Halaman di dalam /dashboard (undangan, tamu, buku tamu) selalu bisa dibuka.
    if (nextUrl.pathname === '/dashboard' && token.role === 'SUPER_ADMIN' && request.cookies.get(AREA_COOKIE)?.value !== 'toko') {
      return NextResponse.redirect(new URL('/admin', request.url))
    }
  }

  // ─── 2. Mode Pemeliharaan ─────────────────────────────────────────────────
  if (CLOSED_IN_MAINTENANCE.some((prefix) => underPrefix(nextUrl.pathname, prefix)) && (await isMaintenanceMode())) {
    const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET })
    if (token?.role !== 'SUPER_ADMIN') {
      return NextResponse.redirect(new URL('/pemeliharaan', request.url))
    }
  }

  // ─── 3. Redirect jika sudah login mengakses /login ────────────────────────
  if (nextUrl.pathname === '/login' || nextUrl.pathname === '/register') {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    })
    if (token && !nextUrl.searchParams.has('expired')) {
      const dest = token.role === 'SUPER_ADMIN' ? '/admin' : '/dashboard'
      const response = NextResponse.redirect(new URL(dest, request.url))
      // Setiap kali masuk, Super Admin mulai lagi dari tampilan Admin
      response.cookies.delete(AREA_COOKIE)
      return response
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
     * - api/admin/video (proxy menyangga dan memotong isi yang besar; route itu memeriksa login sendiri)
     */
    '/((?!_next/static|_next/image|favicon.ico|api/auth|api/admin/video).*)',
  ],
}

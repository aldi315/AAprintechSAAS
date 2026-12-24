import { beforeAll, describe, expect, it, vi } from 'vitest'
import { NextRequest } from 'next/server'
import { encode } from 'next-auth/jwt'

vi.mock('@/lib/maintenance', () => ({ isMaintenanceMode: async () => false }))

import { proxy } from '@/proxy'

const SECRET = 'rahasia-khusus-tes'

async function visit(path: string, role?: 'SUPER_ADMIN' | 'RESELLER' | 'MEMBER', area = '') {
  const session = role ? `next-auth.session-token=${await encode({ token: { id: 'u1', role, resellerId: null, resellerSlug: null }, secret: SECRET })}` : ''
  const res = await proxy(new NextRequest(`http://localhost${path}`, { headers: { cookie: [session, area && `aap-area=${area}`].filter(Boolean).join('; ') } }))
  const location = res.headers.get('location')
  return location ? new URL(location).pathname : 'terbuka'
}

describe('beranda sesuai peran', () => {
  beforeAll(() => {
    vi.stubEnv('NEXTAUTH_SECRET', SECRET)
    vi.stubEnv('NEXTAUTH_URL', 'http://localhost')
  })

  it('mengalihkan admin dari /dashboard ke /admin', async () => {
    expect(await visit('/dashboard', 'SUPER_ADMIN')).toBe('/admin')
    expect(await visit('/dashboard?tab=1', 'SUPER_ADMIN')).toBe('/admin')
    expect(await visit('/admin', 'SUPER_ADMIN')).toBe('terbuka')
  })

  it('membuka dashboard toko hanya setelah admin memilih Toko di header', async () => {
    expect(await visit('/dashboard', 'SUPER_ADMIN', 'toko')).toBe('terbuka')
    expect(await visit('/dashboard', 'SUPER_ADMIN', 'admin')).toBe('/admin')
    expect(await visit('/login', 'SUPER_ADMIN', 'toko')).toBe('/admin')
    // Pilihan itu tidak memberi akses tambahan ke peran lain
    expect(await visit('/admin', 'RESELLER', 'admin')).toBe('/unauthorized')
    expect(await visit('/dashboard', undefined, 'toko')).toBe('/login')
  })

  it('membiarkan admin membuka halaman di dalam /dashboard', async () => {
    expect(await visit('/dashboard/weddings', 'SUPER_ADMIN')).toBe('terbuka')
  })

  it('tidak mengubah reseller, pelanggan, dan pengunjung', async () => {
    expect(await visit('/dashboard', 'RESELLER')).toBe('terbuka')
    expect(await visit('/dashboard', 'MEMBER')).toBe('terbuka')
    expect(await visit('/admin', 'RESELLER')).toBe('/unauthorized')
    expect(await visit('/dashboard')).toBe('/login')
  })
})

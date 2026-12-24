/**
 * INTEGRATION TEST — masuk / daftar dengan Google terhadap database test.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { cleanupTestData, createTestReseller, getTestPrisma } from './helpers/test-db'

const state = vi.hoisted(() => ({ maintenance: false, platform: '' }))
vi.mock('@/lib/maintenance', () => ({ isMaintenanceMode: async () => state.maintenance }))

import { resolveGoogleAccount } from '@/infrastructure/auth/google-account'
import { authRepository } from '@/infrastructure/repositories/auth.repository'

const SLUG = `google-${Date.now()}`
const db = getTestPrisma()
const mail = (name: string) => `${SLUG}_${name}@google.test`
const login = (email: string, extra = {}) => resolveGoogleAccount({ email, email_verified: true, name: 'Uji Google', ...extra })
const count = (email: string) => db.user.count({ where: { email } })

beforeAll(async () => {
  state.platform = (await createTestReseller(SLUG)).resellerId
  vi.spyOn(authRepository, 'findPlatformTenantId').mockImplementation(async () => state.platform)
})
afterAll(async () => {
  await db.user.deleteMany({ where: { email: { startsWith: `${SLUG}_`, endsWith: '@google.test' } } })
  await cleanupTestData([SLUG])
})

describe('login Google', () => {
  it('email baru: dibuatkan akun pelanggan tanpa password, dan hanya sekali', async () => {
    const first = await login(mail('baru').toUpperCase())
    expect(first).toMatchObject({ password: null, user: { email: mail('baru'), role: 'MEMBER', resellerId: state.platform } })
    expect(await login(mail('baru'))).toEqual(first)
    expect(await count(mail('baru'))).toBe(1)
  })

  it('email terdaftar: masuk ke akun lama, peran dan password tidak berubah', async () => {
    const old = await db.user.create({ data: { name: 'Lama', email: mail('Lama'), password: 'hash', role: 'RESELLER' } })
    expect(await login(mail('lama'))).toMatchObject({ password: 'hash', user: { id: old.id, name: 'Lama', role: 'RESELLER' } })
  })

  it('garis bawah tidak dianggap huruf bebas', async () => {
    const other = await db.user.create({ data: { name: 'Lain', email: mail('aXb'), password: 'hash' } })
    const res = await login(mail('a_b'))
    expect(res).toMatchObject({ user: { email: mail('a_b') } })
    expect('user' in res && res.user.id).not.toBe(other.id)
  })

  it('email belum terverifikasi atau kosong ditolak', async () => {
    expect(await login(mail('palsu'), { email_verified: false })).toEqual({ error: 'google-email' })
    expect(await login(mail('palsu'), { email_verified: undefined })).toEqual({ error: 'google-email' })
    expect(await resolveGoogleAccount({ email_verified: true })).toEqual({ error: 'google-email' })
    expect(await count(mail('palsu'))).toBe(0)
  })

  it('akun terhapus ditolak', async () => {
    await db.user.create({ data: { name: 'Hapus', email: mail('hapus'), deletedAt: new Date() } })
    expect(await login(mail('hapus'))).toEqual({ error: 'google-akun' })
  })

  it('pemeliharaan: akun baru ditolak, akun lama tetap bisa masuk', async () => {
    state.maintenance = true
    expect(await login(mail('tutup'))).toEqual({ error: 'pemeliharaan' })
    expect(await login(mail('baru'))).toHaveProperty('user')
    state.maintenance = false
  })
})

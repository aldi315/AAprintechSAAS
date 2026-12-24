/**
 * INTEGRATION TEST — ganti role pengguna: toko, undangan, dan sesi yang masih terbuka.
 */
import { createHash } from 'crypto'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { cleanupTestData, createTestReseller, createTestWedding, getTestPrisma } from './helpers/test-db'

const state = vi.hoisted(() => ({ me: 'admin-uji' }))
vi.hoisted(() => { process.env.NEXTAUTH_SECRET ??= 'uji' })
vi.mock('next/cache', () => ({ revalidatePath: () => {} }))
vi.mock('@/lib/session', () => ({ requireSuperAdmin: async () => ({ user: { id: state.me } }) }))

import { updateUser } from '@/application/actions/user.actions'
import { authOptions } from '@/infrastructure/auth/authOptions'
import { authRepository } from '@/infrastructure/repositories/auth.repository'

const SLUG = `role-${Date.now()}`
const db = getTestPrisma() as any
const mail = (name: string) => `${SLUG}_${name}@role.test`
const jwt = authOptions.callbacks!.jwt as any
let platform: string
let categoryId: string
let templateId: string
let n = 0

const customer = async () => {
  const user = await db.user.create({ data: { name: 'Uji Role', email: mail(`u${++n}`), role: 'MEMBER', tenantId: platform } })
  const token = await jwt({ token: {}, user: { ...(await authRepository.getAuthUser(user.id)), passwordVersion: createHash('sha256').update('').digest('hex').slice(0, 16) } })
  return { user, token }
}
const change = (user: any, role: any, store = {}) => updateUser(user.id, { name: user.name, email: user.email, role, ...store })
const read = (id: string) => db.user.findFirst({ where: { id }, include: { ownedResellers: true } })

beforeAll(async () => {
  platform = (await createTestReseller(SLUG)).resellerId
  vi.spyOn(authRepository, 'findPlatformTenantId').mockImplementation(async () => platform)
  categoryId = (await db.templateCategory.create({ data: { name: SLUG, slug: SLUG } })).id
  templateId = (await db.template.create({ data: { name: SLUG, themeConfig: {}, price: 1, resellerPrice: 1, categoryId } })).id
})
afterAll(async () => {
  const users = await db.user.findMany({ where: { email: { startsWith: `${SLUG}_`, endsWith: '@role.test' } }, select: { id: true } })
  const ids = users.map((u: { id: string }) => u.id)
  await db.reseller.deleteMany({ where: { ownerId: { in: ids } } })
  await db.user.deleteMany({ where: { id: { in: ids } } })
  await db.wedding.deleteMany({ where: { resellerId: platform } })
  await db.template.delete({ where: { id: templateId } })
  await db.templateCategory.delete({ where: { id: categoryId } })
  await cleanupTestData([SLUG])
})

describe('pelanggan dijadikan reseller', () => {
  it('mendapat toko, undangannya ikut pindah, dan sesi lama pindah ke toko itu', async () => {
    const { user, token } = await customer()
    expect(token).toMatchObject({ role: 'MEMBER', resellerId: platform })
    const own = await createTestWedding(platform, templateId, `${SLUG}-milik`)
    const other = await createTestWedding(platform, templateId, `${SLUG}-lain`)
    await db.wedding.update({ where: { id: own.id }, data: { customerId: user.id } })
    const pay = (id: string) => db.payment.create({ data: { resellerId: platform, provider: 'transfer', externalId: `TRF-${id}-x`, amount: 1, payload: { weddingId: id } } })
    const [ownPay, otherPay] = [await pay(own.id), await pay(other.id)]
    await db.media.create({ data: { resellerId: platform, customerId: user.id, provider: 'local', fileUrl: '/x.png', fileType: 'image/png', size: 1 } })

    expect(await change(user, 'RESELLER', { businessName: 'Toko Uji', slug: `${SLUG}-toko` })).toEqual({ success: true })
    const after = await read(user.id)
    expect(after).toMatchObject({ role: 'RESELLER', tenantId: null, ownedResellers: [{ slug: `${SLUG}-toko`, subscriptionStatus: 'ACTIVE' }] })
    const storeId = after.ownedResellers[0].id

    const wedding = (id: string) => db.wedding.findFirst({ where: { id } })
    expect(await wedding(own.id)).toMatchObject({ resellerId: storeId, customerId: null })
    expect(await wedding(other.id)).toMatchObject({ resellerId: platform })
    expect((await db.payment.findUnique({ where: { id: ownPay.id } })).resellerId).toBe(storeId)
    expect((await db.payment.findUnique({ where: { id: otherPay.id } })).resellerId).toBe(platform)
    expect(await db.media.count({ where: { resellerId: storeId } })).toBe(1)

    // Tanpa ini reseller baru melihat semua undangan pelanggan AA Printech
    expect(await jwt({ token: { ...token } })).toMatchObject({ role: 'RESELLER', resellerId: storeId, resellerSlug: `${SLUG}-toko` })
  })

  it('tanpa data toko atau alamat bentrok: tidak ada yang berubah', async () => {
    const { user } = await customer()
    for (const store of [{}, { businessName: 'Toko', slug: 'admin' }, { businessName: 'Toko', slug: `${SLUG}-toko` }]) {
      expect((await change(user, 'RESELLER', store)).success).toBe(false)
    }
    expect(await read(user.id)).toMatchObject({ role: 'MEMBER', tenantId: platform, ownedResellers: [] })
  })

  it('reseller lama tanpa toko bisa diperbaiki lewat Edit', async () => {
    const { user, token } = await customer()
    await db.user.update({ where: { id: user.id }, data: { role: 'RESELLER' } })
    // Belum punya toko: tidak memegang tenant siapa pun
    expect(await jwt({ token: { ...token } })).toMatchObject({ role: 'RESELLER', resellerId: null })
    expect((await change(user, 'RESELLER')).success).toBe(false)
    expect(await change(user, 'RESELLER', { businessName: 'Toko Pulih', slug: `${SLUG}-pulih` })).toEqual({ success: true })
    expect((await read(user.id)).ownedResellers).toHaveLength(1)
    // Mengganti nama saja tidak membuat toko kedua
    expect(await change({ ...user, name: 'Nama Lain' }, 'RESELLER')).toEqual({ success: true })
    expect(await read(user.id)).toMatchObject({ name: 'Nama Lain', ownedResellers: [{ slug: `${SLUG}-pulih` }] })
  })
})

describe('perubahan role lain', () => {
  it('reseller ke pelanggan: toko kosong dihapus, toko berisi ditolak', async () => {
    const { user } = await customer()
    await change(user, 'RESELLER', { businessName: 'Toko Balik', slug: `${SLUG}-balik` })
    const storeId = (await read(user.id)).ownedResellers[0].id
    const w = await createTestWedding(storeId, templateId, `${SLUG}-isi`)
    expect((await change(user, 'MEMBER')).success).toBe(false)
    expect((await read(user.id)).role).toBe('RESELLER')

    await db.wedding.delete({ where: { id: w.id } })
    expect(await change(user, 'MEMBER')).toEqual({ success: true })
    expect(await read(user.id)).toMatchObject({ role: 'MEMBER', tenantId: platform, ownedResellers: [] })
  })

  it('role akun sendiri tidak bisa diubah', async () => {
    const { user } = await customer()
    state.me = user.id
    expect((await change(user, 'SUPER_ADMIN')).success).toBe(false)
    expect((await read(user.id)).role).toBe('MEMBER')
  })
})

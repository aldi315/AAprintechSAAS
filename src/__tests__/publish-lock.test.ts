/**
 * INTEGRATION TEST — masa aktif, publish, unpublish, dan hapus undangan.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanupTestData, createTestReseller, createTestWedding, getTestPrisma } from './helpers/test-db'

const state = vi.hoisted(() => ({ ctx: {} as Record<string, unknown> }))
vi.mock('next/cache', () => ({ revalidatePath: () => {} }))
vi.mock('@/infrastructure/auth/authOptions', () => ({ authOptions: {} }))
vi.mock('@/lib/session', () => ({ requireSuperAdmin: async () => ({}) }))
vi.mock('@/lib/telegram', () => ({ notifyAdmin: () => {}, rupiah: String }))
vi.mock('@/lib/reseller-guard', () => ({
  requireReseller: async () => state.ctx,
  weddingScope: (ctx: { resellerId: string }) => ({ resellerId: ctx.resellerId }),
}))

import { deleteWeddingAction, setPublishedAction } from '@/app/dashboard/weddings/_actions/wedding.actions'
import { updateWeddingStatus } from '@/application/actions/wedding.actions'
import { activeLabel, activeUntil } from '@/lib/active-period'

const SLUG = `publish-${Date.now()}`
const db = getTestPrisma()
let resellerId: string
let categoryId: string
let templateId: string
let id: string
let n = 0
const as = (role: string) => { state.ctx = { ...state.ctx, role } }
const read = () => db.wedding.findFirst({ where: { id } })
const set = (data: Record<string, unknown>) => db.wedding.update({ where: { id }, data })

beforeAll(async () => {
  categoryId = (await db.templateCategory.create({ data: { name: SLUG, slug: SLUG } })).id
  templateId = (await db.template.create({ data: { name: SLUG, themeConfig: {}, price: 1, resellerPrice: 1, categoryId } })).id
  const reseller = await createTestReseller(SLUG)
  resellerId = reseller.resellerId
  state.ctx = reseller.ctx as unknown as Record<string, unknown>
})
beforeEach(async () => {
  id = (await createTestWedding(resellerId, templateId, `${SLUG}-${++n}`)).id
  await set({ price: 50_000 })
  as('MEMBER')
})
afterAll(async () => {
  await db.wedding.deleteMany({ where: { resellerId } })
  await db.template.delete({ where: { id: templateId } })
  await db.templateCategory.delete({ where: { id: categoryId } })
  await cleanupTestData([SLUG])
})

describe('pelanggan', () => {
  it('publish setelah lunas, tanggalnya tercatat, lalu tidak bisa unpublish', async () => {
    expect((await setPublishedAction(id, true)).success).toBe(false)
    await set({ paidAt: new Date('2026-01-01') })
    expect((await read())?.publishedAt).toBeNull()
    expect((await setPublishedAction(id, true)).success).toBe(true)
    const first = (await read())!.publishedAt!
    expect(Date.now() - first.getTime()).toBeLessThan(10_000)

    expect((await setPublishedAction(id, true)).success).toBe(true) // klik ganda
    expect((await setPublishedAction(id, false)).success).toBe(false)
    expect(await read()).toMatchObject({ status: 'PUBLISHED', publishedAt: first })
  })

  it('admin meng-unpublish; publish ulang tidak memperpanjang masa aktif', async () => {
    const first = new Date('2026-05-05')
    await set({ paidAt: first, status: 'PUBLISHED', publishedAt: first })
    expect((await updateWeddingStatus(id, 'DRAFT')).success).toBe(true)
    expect((await setPublishedAction(id, true)).success).toBe(true)
    expect(await read()).toMatchObject({ status: 'PUBLISHED', publishedAt: first })
  })

  it('undangan yang dinonaktifkan admin tidak bisa dipublish sendiri', async () => {
    await set({ paidAt: new Date(), status: 'ARCHIVED' })
    expect((await setPublishedAction(id, true)).success).toBe(false)
  })

  it('hapus: ditolak bila lunas, terbit, atau bukti bayar diperiksa; selain itu boleh', async () => {
    for (const data of [{ paidAt: new Date() }, { paidAt: null, price: 0, status: 'PUBLISHED' }]) {
      await set(data)
      expect((await deleteWeddingAction(id)).success).toBe(false)
    }
    await set({ price: 50_000, status: 'DRAFT' })
    const proof = await db.payment.create({ data: { resellerId, provider: 'transfer', externalId: `TRF-${id}-1`, amount: 1, payload: {} } })
    expect((await deleteWeddingAction(id)).success).toBe(false)
    expect(await read()).not.toBeNull()

    await db.payment.update({ where: { id: proof.id }, data: { status: 'FAILED' } })
    expect((await deleteWeddingAction(id)).success).toBe(true)
    expect(await read()).toBeNull()
  })
})

describe('pengelola', () => {
  it('reseller terkunci seperti pelanggan: tidak bisa unpublish, menghapus, atau mengaktifkan yang dinonaktifkan', async () => {
    as('RESELLER')
    await set({ paidAt: new Date(), status: 'PUBLISHED', publishedAt: new Date() })
    expect((await setPublishedAction(id, false)).success).toBe(false)
    expect((await deleteWeddingAction(id)).success).toBe(false)
    await set({ status: 'DRAFT' })
    expect((await deleteWeddingAction(id)).success).toBe(false) // lunas, belum terbit
    await set({ status: 'ARCHIVED' })
    expect((await setPublishedAction(id, true)).success).toBe(false)
    await set({ status: 'DRAFT', paidAt: null, publishedAt: null })
    expect((await deleteWeddingAction(id)).success).toBe(true)
  })

  it('admin tetap bisa unpublish dan menghapus', async () => {
    as('SUPER_ADMIN')
    await set({ paidAt: new Date(), status: 'PUBLISHED', publishedAt: new Date() })
    expect((await setPublishedAction(id, false)).success).toBe(true)
    expect((await deleteWeddingAction(id)).success).toBe(true)
  })

  it('terbit lewat admin juga memulai masa aktif', async () => {
    await updateWeddingStatus(id, 'PUBLISHED')
    expect((await read())?.publishedAt).not.toBeNull()
  })
})

describe('masa aktif', () => {
  const until = (publishedAt: string | null, events: { startTime: string; endTime?: string | null }[] = [], price = 1) =>
    activeUntil({ price, publishedAt, events, extendedUntil: null })?.toISOString().slice(0, 10) ?? null

  it('6 bulan sejak publish, atau 1 bulan setelah acara terakhir bila lebih lama', () => {
    expect(until('2026-12-24T05:00:00Z')).toBe('2027-06-24')
    expect(until('2026-08-31T05:00:00Z')).toBe('2027-02-28')
    expect(until('2026-12-24T05:00:00Z', [{ startTime: '2027-01-10T01:00:00Z' }])).toBe('2027-06-24')
    expect(until('2026-12-24T05:00:00Z', [{ startTime: '2027-01-10T01:00:00Z' }, { startTime: '2027-08-15T01:00:00Z' }])).toBe('2027-09-15')
    expect(until(null)).toBeNull()
    expect(until('2026-12-24T05:00:00Z', [], 0)).toBeNull()
  })

  it('label memakai tanggal WIB', () => {
    expect(activeLabel('2099-06-23T18:00:00Z')).toBe('Aktif sampai 24 Juni 2099')
    expect(activeLabel('2020-06-23T18:00:00Z')).toBe('Masa aktif berakhir 24 Juni 2020')
  })
})

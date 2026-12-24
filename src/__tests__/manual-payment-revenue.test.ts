/**
 * INTEGRATION TEST — "Tandai lunas" admin ikut masuk hitungan pendapatan, dan dibatalkan tanpa menyentuh uang Midtrans.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanupTestData, createTestReseller, getTestPrisma } from './helpers/test-db'

vi.mock('next/cache', () => ({ revalidatePath: () => {} }))
vi.mock('@/lib/activity', () => ({ logActivity: async () => {}, logWeddingActivity: async () => {}, weddingNames: async () => '' }))
vi.mock('@/lib/session', () => ({ requireSuperAdmin: async () => {} }))

import { setWeddingPaid } from '@/application/actions/wedding.actions'
import { getAdminSystemStats, getPendingTransfers } from '@/application/queries/admin.queries'

const RUN = `pendapatan-${Date.now()}`
const db = getTestPrisma()
let resellerId: string, categoryId: string, templateId: string, id: string, n = 0

/** Selisih pendapatan di dashboard selama satu langkah */
const added = async (step: () => Promise<unknown>) => {
  const before = (await getAdminSystemStats()).totalRevenue
  await step()
  return (await getAdminSystemStats()).totalRevenue - before
}
const pay = (provider: string, status: 'PENDING' | 'PAID', amount: number) =>
  db.payment.create({ data: { resellerId, provider, externalId: `${RUN}-${provider}-${n}`, amount, status, payload: { weddingId: id } } })
const mark = async (paid: boolean) => expect((await setWeddingPaid(id, paid)).success).toBe(true)

beforeAll(async () => {
  resellerId = (await createTestReseller(RUN)).resellerId
  categoryId = (await db.templateCategory.create({ data: { name: RUN, slug: RUN } })).id
  templateId = (await db.template.create({ data: { name: RUN, themeConfig: {}, price: 75_000, categoryId } })).id
})
beforeEach(async () => {
  id = (await db.wedding.create({ data: { resellerId, templateId, slug: `${RUN}-${++n}`, brideName: 'Iko', groomName: 'Oki', price: 75_000 } })).id
})
afterAll(async () => {
  await db.payment.deleteMany({ where: { resellerId } })
  await db.wedding.deleteMany({ where: { resellerId } })
  await db.template.deleteMany({ where: { categoryId } })
  await db.templateCategory.delete({ where: { id: categoryId } })
  await cleanupTestData([RUN])
})

describe('Tandai lunas', () => {
  it('menghitung bukti bayar yang menunggu, sekali saja, dan tidak lagi memintanya diperiksa', async () => {
    await pay('transfer', 'PENDING', 75_000)
    expect(await added(() => mark(true))).toBe(75_000)
    expect((await getPendingTransfers())[id]).toBeUndefined()
    expect(await added(() => Promise.all([mark(true), mark(true)]))).toBe(0)
    expect(await added(() => mark(false))).toBe(-75_000)
    expect((await getPendingTransfers())[id]).toBeDefined()
  })

  it('mencatat harga undangan bila tidak ada bukti, juga saat dibatalkan lalu ditandai lagi', async () => {
    expect(await added(() => Promise.all([mark(true), mark(true)]))).toBe(75_000)
    expect(await added(() => mark(false))).toBe(-75_000)
    expect(await added(() => mark(true))).toBe(75_000)
  })

  it('tidak menggandakan uang Midtrans dan hanya mencatat sisanya', async () => {
    await pay('midtrans', 'PAID', 50_000)
    expect(await added(() => mark(true))).toBe(25_000)
    expect(await added(() => mark(false))).toBe(-25_000)
  })

  it('tidak menganggap sandbox sebagai uang, dan undangan gratis tidak menambah pendapatan', async () => {
    await pay('midtrans-sandbox', 'PAID', 75_000)
    expect(await added(() => mark(true))).toBe(75_000)
    await mark(false)
    await db.wedding.update({ where: { id }, data: { price: 0 } })
    expect(await added(() => mark(true))).toBe(0)
  })
})

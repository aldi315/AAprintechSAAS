/**
 * INTEGRATION TEST — tiga harga: publik & reseller (admin), jual (tiap reseller).
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { cleanupTestData, createTestReseller, getTestPrisma } from './helpers/test-db'

const state = vi.hoisted(() => ({ ctx: {} as Record<string, unknown> }))
vi.mock('next/cache', () => ({ revalidatePath: () => {} }))
vi.mock('@/lib/activity', () => ({ logActivity: async () => {}, logWeddingActivity: async () => {} }))
vi.mock('@/lib/reseller-guard', () => ({ requireTenantManager: async () => state.ctx }))

import { saveSellPricesAction } from '@/app/dashboard/templates/_actions/price.actions'
import { getPublicTemplates } from '@/application/queries/catalog.queries'
import { storeSettingsOf, withPrices } from '@/lib/reseller-store'
import { getTemplateOptions, priceForTemplate } from '@/application/queries/wedding.queries'

const RUN = `harga-${Date.now()}`
const db = getTestPrisma()
let a: string, b: string, t1: string, t2: string, categoryId: string

const MEMBER = { role: 'MEMBER' }
const RESELLER = { role: 'RESELLER' }
const as = (resellerId: string, role = 'RESELLER') => { state.ctx = { resellerId, resellerSlug: RUN, role } }
const store = async (id?: string) => (await getPublicTemplates(id)).find((t) => t.id === t1)?.price

beforeAll(async () => {
  categoryId = (await db.templateCategory.create({ data: { name: RUN, slug: RUN } })).id
  const make = async (n: string, resellerPrice: number) =>
    (await db.template.create({ data: { name: `${RUN} ${n}`, themeConfig: {}, price: 75_000, resellerPrice, categoryId } })).id
  t1 = await make('satu', 50_000)
  t2 = await make('dua', 60_000)
  a = (await createTestReseller(`${RUN}-a`)).resellerId
  b = (await createTestReseller(`${RUN}-b`)).resellerId
  as(a)
})
afterAll(async () => {
  await db.template.deleteMany({ where: { categoryId } })
  await db.templateCategory.delete({ where: { id: categoryId } })
  await cleanupTestData([`${RUN}-a`, `${RUN}-b`])
})

describe('harga jual reseller', () => {
  it('sebelum diatur: pelanggan membayar harga publik, reseller harga reseller', async () => {
    expect([await priceForTemplate(a, t1, MEMBER), await priceForTemplate(a, t1, RESELLER), await store(a)]).toEqual([75_000, 50_000, 75_000])
  })

  it('berlaku hanya untuk pelanggan dan toko reseller itu; harga admin tidak berubah', async () => {
    expect(await saveSellPricesAction([t1], 99_000)).toEqual({ success: true, count: 1 })
    expect([await priceForTemplate(a, t1, MEMBER), await store(a)]).toEqual([99_000, 99_000])
    expect([await priceForTemplate(a, t1, RESELLER), await priceForTemplate(b, t1, MEMBER), await store(b), await store()]).toEqual([50_000, 75_000, 75_000, 75_000])
    expect(await db.template.findUnique({ where: { id: t1 } })).toMatchObject({ price: 75_000, resellerPrice: 50_000 })
    const option = (await getTemplateOptions(a, MEMBER)).find((t) => t.id === t1)
    expect(option?.price).toBe(99_000)
    expect(option).not.toHaveProperty('resellerPrice')
  })

  it('di bawah harga reseller ditolak seluruhnya, juga isian yang tidak wajar', async () => {
    expect((await saveSellPricesAction([t1, t2], 55_000)).success).toBe(false)
    for (const bad of [-1, 1.5, NaN, 100_000_001]) expect((await saveSellPricesAction([t1], bad)).success).toBe(false)
    expect((await saveSellPricesAction([], 99_000)).success).toBe(false)
    expect((await saveSellPricesAction([t1, 'tidak-ada'], 99_000)).success).toBe(false)
    expect(await priceForTemplate(a, t1, MEMBER)).toBe(99_000)
  })

  it('harga reseller dinaikkan admin melewati harga jual: tidak dijual di bawah modal', async () => {
    await db.template.update({ where: { id: t1 }, data: { resellerPrice: 120_000 } })
    expect([await priceForTemplate(a, t1, MEMBER), await store(a)]).toEqual([120_000, 120_000])
    await db.template.update({ where: { id: t1 }, data: { resellerPrice: 50_000 } })
  })

  it('beberapa sekaligus, lalu kembali ke harga publik', async () => {
    expect(await saveSellPricesAction([t1, t2, t1], 80_000)).toEqual({ success: true, count: 2 })
    expect([await priceForTemplate(a, t1, MEMBER), await priceForTemplate(a, t2, MEMBER)]).toEqual([80_000, 80_000])
    expect((await saveSellPricesAction([t1, t2], null)).success).toBe(true)
    expect(await priceForTemplate(a, t1, MEMBER)).toBe(75_000)
  })

  it('harga disembunyikan: tidak ikut terkirim; toko lama tetap menampilkan harga', () => {
    expect([undefined, {}, { store: { showPrices: true } }, { store: { showPrices: false } }].map((s) => storeSettingsOf(s).showPrices)).toEqual([true, true, true, false])
    expect(withPrices([{ id: 'x', price: 5 }], false)).toEqual([{ id: 'x', price: null }])
    expect(withPrices([{ id: 'x', price: 5 }], true)).toEqual([{ id: 'x', price: 5 }])
  })

  it('hanya reseller yang bisa mengatur', async () => {
    as(a, 'SUPER_ADMIN')
    expect((await saveSellPricesAction([t1], 99_000)).success).toBe(false)
    as(a)
  })
})

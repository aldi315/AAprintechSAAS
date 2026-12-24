/** INTEGRATION TEST — pesanan dari form toko masuk ke dashboard reseller itu saja, lalu menjadi undangan pelanggannya. */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { cleanupTestData, createTestReseller, getTestPrisma } from './helpers/test-db'

const state = vi.hoisted(() => ({ ctx: {} as Record<string, unknown>, ip: '', notified: 0 }))
vi.mock('next/cache', () => ({ revalidatePath: () => {} }))
vi.mock('next/headers', () => ({ headers: async () => new Headers({ 'x-forwarded-for': state.ip }) }))
vi.mock('@/infrastructure/auth/authOptions', () => ({ authOptions: {} }))
vi.mock('@/lib/session', () => ({ requireSuperAdmin: async () => ({}) }))
vi.mock('@/lib/telegram', () => ({ notifyAdmin: () => { state.notified++ }, rupiah: String }))
vi.mock('@/lib/reseller-guard', () => ({ requireTenantManager: async () => state.ctx }))

import { submitOrderAction } from '@/app/form/_actions/order.actions'
import { createFromOrderAction, deleteOrderAction } from '@/app/admin/orders/_actions/order.actions'
import { createFromStoreOrderAction, deleteStoreOrderAction } from '@/app/dashboard/orders/_actions/order.actions'
import { countNewOrders, getOrders } from '@/application/queries/order.queries'

/** Selalu tahun depan: tanggal acara tidak boleh lewat atau lebih dari 2 tahun lagi */
const DATE = `${new Date().getUTCFullYear() + 1}-05-04`

const RUN = `pesanan-${Date.now()}`
const db = getTestPrisma()
const stores: { id: string; slug: string; ctx: Record<string, unknown>; customerId: string }[] = []
let categoryId = '', templateId = '', orderId = ''
const input = (name: string) => ({
  customerName: name, whatsapp: '081298765432', kind: 'wedding' as const, templateId, timezone: 'Asia/Jakarta' as const,
  people: [{ fullName: 'Raka Putra', nickname: 'Raka' }, { fullName: 'Ayu Lestari', nickname: 'Ayu' }],
  events: [{ name: 'Akad Nikah', date: DATE, startTime: '08:00', location: 'Masjid Agung' }],
})
const submit = (name: string, store?: string) => {
  state.ip = `10.1.${stores.length}.${Math.floor(Math.random() * 250)}`
  return submitOrderAction(input(name) as Parameters<typeof submitOrderAction>[0], '', store)
}

beforeAll(async () => {
  categoryId = (await db.templateCategory.create({ data: { name: RUN, slug: RUN } })).id
  templateId = (await db.template.create({ data: { name: `Premium ${RUN}`, categoryId, price: 90_000, resellerPrice: 60_000, themeConfig: { version: 1, theme: {}, sections: [] } } })).id
  for (const key of ['a', 'b']) {
    const r = await createTestReseller(`${RUN}-${key}`)
    const { slug } = await db.reseller.update({ where: { id: r.resellerId }, data: { subscriptionStatus: 'ACTIVE', settings: { payment: { whatsapp: '6281234567890', accounts: [] } } } })
    const customer = await db.user.create({ data: { name: `Pelanggan ${key}`, email: `${key}@${RUN}.test`, role: 'MEMBER', tenantId: r.resellerId } })
    stores.push({ id: r.resellerId, slug, ctx: { ...r.ctx, role: 'RESELLER' }, customerId: customer.id })
  }
})
afterAll(async () => {
  await db.invitationOrder.deleteMany({ where: { customerName: { contains: RUN } } })
  await db.activityLog.deleteMany({ where: { OR: [{ actorName: { contains: RUN } }, { resellerId: { in: stores.map((s) => s.id) } }] } })
  await db.wedding.deleteMany({ where: { resellerId: { in: stores.map((s) => s.id) } } })
  await db.user.deleteMany({ where: { id: { in: stores.map((s) => s.customerId) } } })
  await db.template.delete({ where: { id: templateId } })
  await db.templateCategory.delete({ where: { id: categoryId } })
  await cleanupTestData([`${RUN}-a`, `${RUN}-b`])
})

describe('pesanan toko', () => {
  it('tersimpan untuk toko itu saja, tanpa mengabari admin', async () => {
    const [a, b] = stores
    expect(await submit(`Dewi ${RUN}`, a.slug)).toMatchObject({ success: true })
    expect(state.notified).toBe(0)
    const { items, newCount } = await getOrders(a.id, 'baru', '', 1)
    expect(items.map((o) => o.customerName)).toEqual([`Dewi ${RUN}`])
    expect(newCount).toBe(1)
    orderId = items[0].id
    expect(await countNewOrders(a.id)).toBe(1)
    expect(await countNewOrders(b.id)).toBe(0)
    expect((await getOrders(null, 'semua', RUN, 1)).total).toBe(0)
  })

  it('form AA Printech tetap masuk ke admin, bukan ke reseller', async () => {
    expect((await submit(`Umum ${RUN}`)).success).toBe(true)
    expect(state.notified).toBe(1)
    expect((await getOrders(null, 'semua', RUN, 1)).total).toBe(1)
    expect((await getOrders(stores[0].id, 'semua', '', 1)).total).toBe(1)
  })

  it('toko yang tidak ada atau tanpa nomor WhatsApp ditolak', async () => {
    expect((await submit(`X ${RUN}`, 'toko-tidak-ada')).success).toBe(false)
    await db.reseller.update({ where: { id: stores[1].id }, data: { settings: {} } })
    expect((await submit(`X ${RUN}`, stores[1].slug)).success).toBe(false)
  })

  it('reseller lain dan admin platform tidak bisa memakai atau menghapusnya', async () => {
    const [a, b] = stores
    state.ctx = b.ctx
    expect((await createFromStoreOrderAction(orderId, templateId, b.customerId)).success).toBe(false)
    await deleteStoreOrderAction(orderId)
    await deleteOrderAction(orderId)
    expect((await createFromOrderAction(orderId, templateId)).success).toBe(false)
    expect((await getOrders(a.id, 'semua', '', 1)).total).toBe(1)
  })

  it('dibuatkan undangan untuk pelanggan sendiri, dengan harga jual dan komisi, sekali saja', async () => {
    const [a, b] = stores
    state.ctx = a.ctx
    expect((await createFromStoreOrderAction(orderId, templateId)).success).toBe(false)
    expect((await createFromStoreOrderAction(orderId, templateId, b.customerId)).success).toBe(false)
    const results = await Promise.all([1, 2].map(() => createFromStoreOrderAction(orderId, templateId, a.customerId)))
    expect(results.filter((r) => r.success)).toHaveLength(1)
    const made = await db.wedding.findMany({ where: { resellerId: a.id }, include: { events: true } })
    expect(made).toHaveLength(1)
    expect(made[0]).toMatchObject({ customerId: a.customerId, groomName: 'Raka', brideName: 'Ayu', status: 'DRAFT', commission: made[0].price - 60_000 })
    expect(made[0].price).toBeGreaterThanOrEqual(60_000)
    expect(made[0].events).toHaveLength(1)
    expect(await countNewOrders(a.id)).toBe(0)
  })
})

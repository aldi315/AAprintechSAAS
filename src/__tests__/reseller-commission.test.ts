/**
 * INTEGRATION TEST — pelanggan reseller membayar ke AA Printech, komisi masuk saldo reseller, lalu dicairkan.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanupTestData, createTestReseller, getTestPrisma } from './helpers/test-db'

const state = vi.hoisted(() => ({ ctx: {} as Record<string, unknown> }))
vi.mock('next/cache', () => ({ revalidatePath: () => {} }))
vi.mock('@/lib/activity', () => ({ logActivity: async () => {}, logWeddingActivity: async () => {}, weddingNames: async () => '' }))
vi.mock('@/lib/activity-record', () => ({ recordActivity: async () => {} }))
vi.mock('@/lib/telegram', () => ({ notifyAdmin: () => {}, rupiah: (n: number) => `Rp ${n}` }))
vi.mock('@/lib/session', () => ({ requireSuperAdmin: async () => { if (state.ctx.role !== 'SUPER_ADMIN') throw new Error('ditolak') } }))
vi.mock('@/lib/reseller-guard', () => ({
  requireReseller: async () => state.ctx,
  requireTenantManager: async () => { if (state.ctx.role === 'MEMBER') throw new Error('ditolak'); return state.ctx },
  weddingScope: (c: Record<string, string>) => (c.role === 'MEMBER' ? { resellerId: c.resellerId, customerId: c.userId } : { resellerId: c.resellerId }),
}))

import { processPayoutAction } from '@/app/admin/payouts/_actions/payout.actions'
import { requestPayoutAction } from '@/app/dashboard/saldo/_actions/payout.actions'
import { saveResellerPaymentAction } from '@/app/dashboard/settings/_actions/payment.actions'
import { switchTemplateAction } from '@/app/dashboard/weddings/_actions/schema.actions'
import { createWeddingAction, deleteWeddingAction } from '@/app/dashboard/weddings/_actions/wedding.actions'
import { reviewTransferAction } from '@/application/actions/transfer-review.actions'
import { setWeddingPaid } from '@/application/actions/wedding.actions'
import { getWeddingById, getWeddingsByReseller, invoiceFor } from '@/application/queries/wedding.queries'
import { getBalance, settleCommission } from '@/lib/commission'
import { applyTransactionStatus } from '@/lib/midtrans'
import { prisma } from '@/lib/prisma'

const RUN = `komisi-${Date.now()}`
const db = getTestPrisma()
const ACCOUNT = { bank: 'BCA', number: '1234567890', holder: 'Toko Uji' }
let a: string, b: string, customerId: string, categoryId: string, cheap: string, low: string, dear: string, id: string, n = 0

const as = (role: string, resellerId = a) => { state.ctx = { resellerId, resellerSlug: RUN, role, userId: role === 'MEMBER' ? customerId : 'pengelola' } }
const read = () => db.wedding.findFirst({ where: { id } })
const paidByAdmin = async (paid = true, wid = id) => { as('SUPER_ADMIN'); expect((await setWeddingPaid(wid, paid)).success).toBe(true) }
const available = async () => (await getBalance(a)).available
const midtrans = (order_id: string, transaction_status: string) =>
  applyTransactionStatus({ order_id, transaction_status, gross_amount: '75000.00', status_code: '200' } as Parameters<typeof applyTransactionStatus>[0])

beforeAll(async () => {
  categoryId = (await db.templateCategory.create({ data: { name: RUN, slug: RUN } })).id
  const make = async (name: string, price: number, resellerPrice: number) =>
    (await db.template.create({ data: { name: `${RUN} ${name}`, themeConfig: {}, price, resellerPrice, categoryId } })).id
  cheap = await make('satu', 75_000, 52_500)
  low = await make('dua', 70_000, 65_000)
  dear = await make('tiga', 95_000, 60_000)
  a = (await createTestReseller(`${RUN}-a`)).resellerId
  b = (await createTestReseller(`${RUN}-b`)).resellerId
  customerId = (await db.user.create({ data: { name: 'Pelanggan', email: `${RUN}@test.local`, password: 'x', role: 'MEMBER', tenantId: a } })).id
  as('RESELLER')
  expect((await saveResellerPaymentAction({ whatsapp: '081234567890', accounts: [ACCOUNT] })).success).toBe(true)
})
beforeEach(async () => {
  await db.resellerPayout.deleteMany({ where: { resellerId: { in: [a, b] } } })
  await db.resellerCommission.deleteMany({ where: { resellerId: { in: [a, b] } } })
  as('MEMBER')
  const fd = new FormData()
  for (const [k, v] of Object.entries({ groomName: 'Andi', brideName: 'Sinta', slug: `${RUN}-${++n}`, templateId: cheap })) fd.set(k, v)
  const res = await createWeddingAction(fd)
  expect(res.success).toBe(true)
  id = res.id!
})
afterAll(async () => {
  await db.resellerPayout.deleteMany({ where: { resellerId: { in: [a, b] } } })
  await db.resellerCommission.deleteMany({ where: { resellerId: { in: [a, b] } } })
  await db.wedding.deleteMany({ where: { resellerId: { in: [a, b] } } })
  await db.user.deleteMany({ where: { id: customerId } })
  await db.template.deleteMany({ where: { categoryId } })
  await db.templateCategory.delete({ where: { id: categoryId } })
  await cleanupTestData([`${RUN}-a`, `${RUN}-b`])
})

describe('komisi', () => {
  it('pelanggan ditagih harga jual dan tidak menerima angka komisinya', async () => {
    expect(await read()).toMatchObject({ price: 75_000, commission: 22_500 })
    const scope = { resellerId: a, customerId }
    for (const w of [await getWeddingById(scope, id), (await getWeddingsByReseller(scope)).items.find((x) => x.id === id)]) {
      expect(w).toMatchObject({ price: 75_000, commission: { total: 0, settled: 0 } })
      expect(JSON.stringify(w)).not.toMatch(/22500|52500/)
    }
    expect((await getWeddingById({ resellerId: a }, id))?.commission).toEqual({ total: 22_500, settled: 0 })
    expect(await invoiceFor(a, cheap, null)).toEqual({ price: 52_500, commission: 0 })
  })

  it('masuk saldo hanya setelah lunas, sekali saja, dan ditarik bila dibatalkan', async () => {
    expect(await available()).toBe(0)
    await paidByAdmin()
    await paidByAdmin()
    expect(await available()).toBe(22_500)
    await paidByAdmin(false)
    expect(await available()).toBe(0)
    await paidByAdmin()
    expect(await available()).toBe(22_500)
    expect(await db.resellerCommission.count({ where: { weddingId: id } })).toBe(1)
    expect((await getBalance(b)).available).toBe(0)
  })

  it('bukti transfer yang diterima', async () => {
    const pay = await db.payment.create({ data: { resellerId: a, provider: 'transfer', externalId: `TRF-${id}-1`, amount: 75_000, payload: { weddingId: id } } })
    as('SUPER_ADMIN')
    expect((await reviewTransferAction(pay.id, true)).success).toBe(true)
    expect(await available()).toBe(22_500)
  })

  it('Midtrans: notifikasi bersamaan tidak menggandakan; pengembalian dana menarik komisi', async () => {
    const order = `WED-${id}-1`
    await db.payment.create({ data: { resellerId: a, provider: 'midtrans', externalId: order, amount: 75_000, payload: { weddingId: id } } })
    await Promise.all([1, 2, 3].map(() => midtrans(order, 'settlement')))
    expect(await available()).toBe(22_500)
    await midtrans(order, 'refund')
    expect(await available()).toBe(0)
  })

  it('Midtrans sandbox tidak menambah saldo', async () => {
    const order = `WED-${id}-uji`
    await db.payment.create({ data: { resellerId: a, provider: 'midtrans-sandbox', externalId: order, amount: 75_000, payload: { weddingId: id } } })
    expect(await midtrans(order, 'settlement')).toBe('PAID')
    expect((await read())?.paidAt).not.toBeNull()
    expect(await available()).toBe(0)
    expect(await db.resellerCommission.count({ where: { weddingId: id } })).toBe(0)
  })

  it('undangan dihapus: saldo tetap, kecuali uangnya kemudian dikembalikan', async () => {
    await paidByAdmin()
    as('SUPER_ADMIN') // yang sudah lunas hanya bisa dihapus admin
    expect((await deleteWeddingAction(id)).success).toBe(true)
    await settleCommission(prisma, id)
    expect(await available()).toBe(22_500)
    await settleCommission(prisma, id, true)
    expect(await available()).toBe(0)
  })

  it('ganti template: ikut harga baru; setelah lunas bagian AA Printech tidak berkurang', async () => {
    as('RESELLER')
    expect((await switchTemplateAction(id, dear)).success).toBe(true)
    expect(await read()).toMatchObject({ price: 95_000, commission: 35_000 })
    expect((await switchTemplateAction(id, cheap)).success).toBe(true)
    await paidByAdmin()
    as('MEMBER')
    expect((await switchTemplateAction(id, dear)).success).toBe(false)
    expect((await switchTemplateAction(id, low)).success).toBe(true)
    expect(await read()).toMatchObject({ price: 75_000, commission: 10_000 })
    expect(await available()).toBe(10_000)
  })
})

describe('pencairan', () => {
  beforeEach(async () => { await paidByAdmin(); as('RESELLER') })
  const ask = (amount: number, number = ACCOUNT.number) => requestPayoutAction(amount, number)
  const last = () => db.resellerPayout.findFirst({ where: { resellerId: a }, orderBy: { createdAt: 'desc' } })

  it('menolak jumlah, rekening, dan peran yang salah', async () => {
    for (const bad of [0, -20_000, 9_999, 15_000.5, NaN, 22_501]) expect((await ask(bad)).success).toBe(false)
    expect((await ask(20_000, '999')).success).toBe(false)
    as('RESELLER', b)
    expect((await ask(20_000)).success).toBe(false)
    as('MEMBER')
    await expect(ask(20_000)).rejects.toThrow()
    as('SUPER_ADMIN')
    expect((await ask(20_000)).success).toBe(false)
    as('RESELLER')
    await expect(processPayoutAction('x', true)).rejects.toThrow()
    expect(await db.resellerPayout.count({ where: { resellerId: a } })).toBe(0)
  })

  it('klik bersamaan hanya membuat satu pencairan', async () => {
    const results = await Promise.all([ask(20_000), ask(20_000), ask(20_000)])
    expect(results.filter((r) => r.success)).toHaveLength(1)
    expect(await getBalance(a)).toEqual({ available: 2_500, earned: 22_500, pending: 20_000, paidOut: 0 })
  })

  it('ditransfer: tidak bisa diproses dua kali; ditolak: saldo kembali', async () => {
    expect((await ask(12_000)).success).toBe(true)
    let payout = (await last())!
    expect(payout).toMatchObject({ bank: 'BCA', accountNumber: ACCOUNT.number, accountHolder: ACCOUNT.holder, status: 'PENDING' })
    as('SUPER_ADMIN')
    expect((await processPayoutAction(payout.id, false)).success).toBe(false) // tanpa alasan
    const both = await Promise.all([processPayoutAction(payout.id, true, 'REF1'), processPayoutAction(payout.id, false, 'salah')])
    expect(both.filter((r) => r.success)).toHaveLength(1)
    await db.resellerPayout.deleteMany({ where: { resellerId: a } })

    as('RESELLER')
    expect((await ask(22_500)).success).toBe(true)
    payout = (await last())!
    as('SUPER_ADMIN')
    expect((await processPayoutAction(payout.id, false, 'Nama tidak cocok')).success).toBe(true)
    expect(await available()).toBe(22_500)
    as('RESELLER')
    expect((await ask(22_500)).success).toBe(true)
  })

  it('pembayaran dibatalkan setelah diajukan: tidak bisa ditandai ditransfer', async () => {
    expect((await ask(22_500)).success).toBe(true)
    const payout = (await last())!
    await paidByAdmin(false)
    expect(await available()).toBe(-22_500)
    expect((await processPayoutAction(payout.id, true)).success).toBe(false)
    expect((await processPayoutAction(payout.id, false, 'Pembayaran dibatalkan')).success).toBe(true)
    expect(await available()).toBe(0)
  })
})

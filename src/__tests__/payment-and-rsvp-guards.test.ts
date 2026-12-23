/**
 * INTEGRATION TEST — harga ganti template, nominal pembayaran, dan batas kiriman RSVP.
 * Server Action asli terhadap database test; yang ditiru hanya sesi, header, dan cache Next.js.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanupTestData, createTestReseller, createTestWedding, getTestPrisma } from './helpers/test-db'

const state = vi.hoisted(() => ({ ctx: {} as Record<string, unknown>, ip: '1.1.1.1' }))
vi.mock('next/cache', () => ({ revalidatePath: () => {} }))
vi.mock('next/headers', () => ({ headers: async () => new Headers({ 'x-forwarded-for': state.ip }) }))
vi.mock('@/lib/session', () => ({ requireSuperAdmin: async () => ({}) }))
vi.mock('@/lib/reseller-guard', () => ({
  requireReseller: async () => state.ctx,
  weddingScope: (ctx: { resellerId: string }) => ({ resellerId: ctx.resellerId }),
}))

import { switchTemplateAction } from '@/app/dashboard/weddings/_actions/schema.actions'
import { submitRsvpAction } from '@/app/invitation/[slug]/_actions/submit-rsvp.action'
import { reviewTransferAction } from '@/application/actions/transfer-review.actions'
import { applyTransactionStatus } from '@/lib/midtrans'

const SLUG = `guard-${Date.now()}`
const db = getTestPrisma()
let resellerId: string
let cheap: string
let pricey: string
let weddingId: string
let categoryId: string
let n = 0

const template = async (name: string, resellerPrice: number) =>
  (await db.template.create({ data: { name: `${SLUG} ${name}`, themeConfig: {}, price: resellerPrice, resellerPrice, categoryId } })).id
const wedding = () => db.wedding.findFirstOrThrow({ where: { id: weddingId } })
const setWedding = (data: Record<string, unknown>) => db.wedding.update({ where: { id: weddingId }, data })
const pay = (provider: string, prefix: string, amount: number) =>
  db.payment.create({
    data: { resellerId, provider, externalId: `${prefix}-${weddingId}-${++n}`, amount, status: 'PENDING', payload: { weddingId } },
  })

beforeAll(async () => {
  categoryId = (await db.templateCategory.create({ data: { name: SLUG, slug: SLUG } })).id
  cheap = await template('murah', 50_000)
  pricey = await template('mahal', 100_000)
  const reseller = await createTestReseller(SLUG)
  resellerId = reseller.resellerId
  state.ctx = reseller.ctx as unknown as Record<string, unknown>
})
beforeEach(async () => {
  weddingId = (await createTestWedding(resellerId, cheap, `${SLUG}-${++n}`)).id
  await setWedding({ price: 50_000 })
})
afterAll(async () => {
  await db.wedding.deleteMany({ where: { resellerId } })
  await db.template.deleteMany({ where: { categoryId } })
  await db.templateCategory.delete({ where: { id: categoryId } })
  await cleanupTestData([SLUG])
})

describe('ganti template', () => {
  it('belum lunas: harga ikut template baru', async () => {
    expect((await switchTemplateAction(weddingId, pricey)).success).toBe(true)
    expect(await wedding()).toMatchObject({ templateId: pricey, price: 100_000 })
  })

  it('sudah lunas: ditolak ke yang lebih mahal, boleh ke yang lebih murah', async () => {
    await setWedding({ paidAt: new Date() })
    expect((await switchTemplateAction(weddingId, pricey)).success).toBe(false)
    expect(await wedding()).toMatchObject({ templateId: cheap, price: 50_000 })

    await setWedding({ templateId: pricey, price: 100_000 })
    expect((await switchTemplateAction(weddingId, cheap)).success).toBe(true)
    // Harga yang sudah dibayar tetap, jadi bisa kembali ke template semula
    expect((await switchTemplateAction(weddingId, pricey)).success).toBe(true)
  })

  it('terbit tanpa bayar: tidak bisa pindah ke template berbayar', async () => {
    await setWedding({ price: 0, status: 'PUBLISHED' })
    expect((await switchTemplateAction(weddingId, pricey)).success).toBe(false)
  })

  it('bukti transfer sedang diperiksa: tidak bisa pindah ke yang lebih mahal', async () => {
    await pay('transfer', 'TRF', 50_000)
    expect((await switchTemplateAction(weddingId, pricey)).success).toBe(false)
  })
})

describe('nominal pembayaran', () => {
  const settle = (order_id: string, gross_amount: string) =>
    applyTransactionStatus({ order_id, gross_amount, status_code: '200', transaction_status: 'settlement' })

  it('Midtrans: transaksi lama yang kurang dari harga sekarang tidak melunasi undangan', async () => {
    const payment = await pay('midtrans', 'WED', 50_000)
    await setWedding({ price: 100_000 })
    await settle(payment.externalId!, '50000.00')
    expect((await wedding()).paidAt).toBeNull()
  })

  it('Midtrans: nominal sesuai melunasi undangan', async () => {
    const payment = await pay('midtrans', 'WED', 50_000)
    await settle(payment.externalId!, '50000.00')
    expect((await wedding()).paidAt).not.toBeNull()
  })

  it('transfer: nominal kurang tidak bisa disetujui, nominal sesuai bisa', async () => {
    const payment = await pay('transfer', 'TRF', 50_000)
    await setWedding({ price: 100_000 })
    expect((await reviewTransferAction(payment.id, true)).success).toBe(false)
    expect((await wedding()).paidAt).toBeNull()
    await setWedding({ price: 50_000 })
    expect((await reviewTransferAction(payment.id, true)).success).toBe(true)
    expect((await wedding()).paidAt).not.toBeNull()
  })
})

describe('batas kiriman RSVP', () => {
  it('menolak kiriman ke-21 dari satu jaringan, tamu dari jaringan lain tetap bisa', async () => {
    await setWedding({ status: 'PUBLISHED' })
    const send = () => submitRsvpAction({ weddingId, guestName: 'Tamu', attendance: 'ATTENDING', totalGuest: 1, message: 'Selamat' })
    for (let i = 0; i < 20; i++) expect((await send()).success).toBe(true)
    expect((await send()).success).toBe(false)
    state.ip = '2.2.2.2'
    expect((await send()).success).toBe(true)
  })

  it('menolak nama yang hanya spasi', async () => {
    await setWedding({ status: 'PUBLISHED' })
    expect((await submitRsvpAction({ weddingId, guestName: '   ', attendance: 'ATTENDING', totalGuest: 1 })).success).toBe(false)
  })
})

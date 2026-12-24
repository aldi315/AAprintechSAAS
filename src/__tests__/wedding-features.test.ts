/**
 * INTEGRATION TEST — fitur tambahan berbayar (QR Check-in, Filter Selfie): dipilih saat membuat undangan atau
 * ditambah setelah lunas, ditagih bersama harga template, dan baru bisa dipakai setelah dibayar.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

const state = vi.hoisted(() => ({ user: null as null | Record<string, unknown> }))
vi.mock('next-auth', async (original) => ({ ...(await original<object>()), getServerSession: async () => (state.user ? { user: state.user } : null) }))
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))
vi.mock('next/headers', () => ({ headers: async () => new Headers(), cookies: async () => ({ get: () => undefined }) }))
vi.mock('next/navigation', () => ({ redirect: (to: string) => { throw new Error(`REDIRECT ${to}`) } }))
vi.mock('@/infrastructure/storage/files', () => ({ saveFile: async (name: string) => `/uploads/${name}` }))

import { prisma as db } from '@/lib/prisma'
import { applyTransactionStatus, weddingOrderId } from '@/lib/midtrans'
import { getBalance } from '@/lib/commission'
import { featureTerms } from '@/lib/features'
import { updateUser } from '@/application/actions/user.actions'
import { getWeddingById, getWeddingsByReseller } from '@/application/queries/wedding.queries'
import { billOf, hasFeature, type FeatureKey } from '@/lib/features.shared'
import { setWeddingPaid } from '@/application/actions/wedding.actions'
import { reviewTransferAction } from '@/application/actions/transfer-review.actions'
import { getCheckInToken, getCheckInWedding, guestForQr } from '@/application/queries/check-in.queries'
import { renewCheckInLinkAction } from '@/app/dashboard/checkin/_actions/link.actions'
import { saveFeaturePricesAction } from '@/app/admin/settings/_actions/feature-prices.actions'
import { createWeddingAction, deleteWeddingAction, setPublishedAction, updateFeaturesAction } from '@/app/dashboard/weddings/_actions/wedding.actions'
import { switchTemplateAction } from '@/app/dashboard/weddings/_actions/schema.actions'
import { submitTransferProofAction } from '@/app/dashboard/weddings/[id]/bayar/_actions/transfer.actions'

const RUN = `fitur${Date.now().toString(36)}`
const PNG = Uint8Array.from(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64'))
let member: Record<string, unknown>, stranger: Record<string, unknown>, admin: Record<string, unknown>
let resellerId = '', categoryId = '', cheap = '', pricey = '', free = '', n = 0

const wed = (id: string) => db.wedding.findUniqueOrThrow({ where: { id }, include: { features: true } })
const due = async (id: string) => billOf(await wed(id)).due
const owns = async (id: string, key: FeatureKey) => hasFeature((await wed(id)).features, key)
const paidSum = async (id: string) => Number((await db.payment.aggregate({ where: { status: 'PAID', payload: { path: ['weddingId'], equals: id } }, _sum: { amount: true } }))._sum.amount ?? 0)
const as = async <T>(user: typeof member, run: () => Promise<T>) => {
  const before = state.user
  state.user = user
  try { return await run() } finally { state.user = before }
}

async function create(templateId: string, features: string[] = []) {
  const fd = new FormData()
  Object.entries({ groomName: 'Raka Uji', brideName: 'Ayu Uji', slug: `${RUN}-${++n}`, templateId }).forEach(([k, v]) => fd.set(k, v))
  features.forEach((f) => fd.append('features', f))
  return createWeddingAction(fd)
}
const make = async (templateId: string, features: string[] = []) => (await create(templateId, features)).id!

/** Seperti createPaymentAction, tanpa memanggil Midtrans */
async function startOnline(id: string) {
  const { due: amount, ...items } = billOf(await wed(id))
  const externalId = `${weddingOrderId(id)}${++n}`
  await db.payment.create({ data: { resellerId, provider: 'midtrans', externalId, amount, status: 'PENDING', payload: { weddingId: id, items } } })
  return (transaction_status: string) => applyTransactionStatus({ order_id: externalId, status_code: '200', gross_amount: `${amount}.00`, transaction_status })
}
async function sendProof(id: string) {
  const fd = new FormData()
  Object.entries({ weddingId: id, method: 'bank', senderName: 'Pengirim', senderBank: 'BCA' }).forEach(([k, v]) => fd.set(k, v))
  fd.set('proof', new File([PNG], 'bukti.png', { type: 'image/png' }))
  expect(await submitTransferProofAction(fd)).toEqual({ success: true })
  return (await db.payment.findFirstOrThrow({ where: { provider: 'transfer', status: 'PENDING', payload: { path: ['weddingId'], equals: id } } }))
}

beforeAll(async () => {
  const boss = await db.user.create({ data: { name: `Bos ${RUN}`, email: `bos@${RUN}.test`, role: 'RESELLER' } })
  resellerId = (await db.reseller.create({ data: { businessName: RUN, slug: RUN, ownerId: boss.id } })).id
  const [a, b] = await Promise.all(['a', 'b'].map((x) => db.user.create({ data: { name: `${x} ${RUN}`, email: `${x}@${RUN}.test`, role: 'MEMBER', tenantId: resellerId } })))
  const root = await db.user.create({ data: { name: `Admin ${RUN}`, email: `admin@${RUN}.test`, role: 'SUPER_ADMIN' } })
  categoryId = (await db.templateCategory.create({ data: { name: RUN, slug: RUN } })).id
  const template = async (name: string, price: number, resellerPrice: number) => (await db.template.create({ data: { name: `${RUN} ${name}`, categoryId, price, resellerPrice, themeConfig: {} } })).id
  ;[cheap, pricey, free] = [await template('A', 100_000, 60_000), await template('B', 150_000, 90_000), await template('C', 0, 0)]
  const session = (u: typeof a) => ({ id: u.id, name: u.name, email: u.email, role: 'MEMBER', resellerId, resellerSlug: RUN })
  member = session(a)
  stranger = session(b)
  admin = { id: root.id, name: root.name, email: root.email, role: 'SUPER_ADMIN' }
  const account = JSON.stringify([{ bank: 'BCA', number: '1234567890', holder: 'Uji' }])
  await db.siteSetting.upsert({ where: { key: 'payment.bankAccounts' }, create: { key: 'payment.bankAccounts', value: account }, update: { value: account } })
})
beforeEach(async () => {
  state.user = admin
  expect(await saveFeaturePricesAction({ qr: 20_000, selfie: 20_000 }, 50)).toEqual({ success: true })
  state.user = member
})
afterAll(async () => {
  await db.activityLog.deleteMany({ where: { actorName: { contains: RUN } } })
  await db.$executeRaw`delete from "Payment" where "resellerId" = ${resellerId}`
  await db.$executeRaw`delete from "ResellerCommission" where "resellerId" = ${resellerId}`
  await db.$executeRaw`delete from "Wedding" where "resellerId" = ${resellerId}`
  await db.$executeRaw`delete from "User" where "tenantId" = ${resellerId}`
  await db.$executeRaw`delete from "Reseller" where id = ${resellerId}`
  await db.$executeRaw`delete from "Template" where "categoryId" = ${categoryId}`
  await db.$executeRaw`delete from "TemplateCategory" where id = ${categoryId}`
  await db.$executeRaw`delete from "User" where email like ${`%@${RUN}.test`}`
})

describe('memilih fitur', () => {
  it('tagihan = harga template + fitur; komisi fitur dicatat terpisah dari komisi template', async () => {
    expect(await due(await make(cheap))).toBe(100_000)
    expect(await due(await make(cheap, ['selfie']))).toBe(120_000)
    const both = await make(cheap, ['qr', 'selfie', 'qr'])
    expect(await due(both)).toBe(140_000)
    expect((await wed(both)).commission).toBe(40_000)
    expect((await create(cheap, ['gratisan'])).success).toBe(false)
  })

  it('bisa dilepas dan ditambah sebelum bayar, dan tetap ada saat template diganti', async () => {
    const id = await make(cheap, ['qr'])
    expect(await updateFeaturesAction(id, ['selfie'])).toEqual({ success: true })
    expect((await wed(id)).features.map((f) => f.feature)).toEqual(['selfie'])
    expect((await switchTemplateAction(id, pricey)).success).toBe(true)
    expect(await due(id)).toBe(170_000)
  })

  it('orang lain dan fitur karangan ditolak', async () => {
    const id = await make(cheap)
    expect((await as(stranger, () => updateFeaturesAction(id, ['qr']))).success).toBe(false)
    expect((await updateFeaturesAction(id, ['vip'] as never)).success).toBe(false)
    expect((await wed(id)).features).toEqual([])
    await expect(saveFeaturePricesAction({ qr: 0, selfie: 0 }, 50)).rejects.toThrow()
  })

  it('harga baru dari admin tidak mengubah yang sudah dipilih; harga 0 langsung aktif', async () => {
    const id = await make(cheap, ['qr'])
    await as(admin, async () => {
      expect((await saveFeaturePricesAction({ qr: -1, selfie: 1.5 }, 50)).success).toBe(false)
      expect(await saveFeaturePricesAction({ qr: 35_000, selfie: 0 }, 50)).toEqual({ success: true })
    })
    expect(await updateFeaturesAction(id, ['qr', 'selfie'])).toEqual({ success: true })
    expect(await due(id)).toBe(120_000)
    expect([await owns(id, 'qr'), await owns(id, 'selfie')]).toEqual([false, true])
    expect(await due(await make(cheap, ['qr']))).toBe(135_000)
  })
})

describe('membayar', () => {
  it('online: satu pembayaran melunasi undangan dan fiturnya, notifikasi ganda aman', async () => {
    const id = await make(cheap, ['qr', 'selfie'])
    const notify = await startOnline(id)
    await Promise.all([notify('settlement'), notify('settlement')])
    expect((await wed(id)).paidAt).not.toBeNull()
    expect([await owns(id, 'qr'), await owns(id, 'selfie'), await due(id), await paidSum(id)]).toEqual([true, true, 0, 140_000])
  })

  it('tambahan setelah lunas dan terbit: hanya selisihnya, undangan tetap terbit, pengembalian fitur tidak menarik komisi template', async () => {
    const id = await make(cheap)
    await (await startOnline(id))('settlement')
    expect(await setPublishedAction(id, true)).toEqual({ success: true })
    const { paidAt } = await wed(id)
    const balance = (await getBalance(resellerId)).earned
    expect(await updateFeaturesAction(id, ['selfie'])).toEqual({ success: true })
    expect([await due(id), await owns(id, 'selfie')]).toEqual([20_000, false])
    const notify = await startOnline(id)
    await notify('settlement')
    expect(await wed(id)).toMatchObject({ status: 'PUBLISHED', paidAt, price: 100_000 })
    expect([await due(id), await owns(id, 'selfie')]).toEqual([0, true])
    // Yang sudah dibayar tidak bisa dilepas
    await updateFeaturesAction(id, [])
    expect(await owns(id, 'selfie')).toBe(true)
    // Uang fiturnya dikembalikan: undangannya tetap lunas
    await notify('refund')
    expect([(await wed(id)).paidAt, await owns(id, 'selfie'), (await getBalance(resellerId)).earned]).toEqual([paidAt, false, balance])
  })

  it('transaksi lama: fitur yang sudah dibayar tetap diberikan, template lebih mahal tidak ikut lunas', async () => {
    const id = await make(cheap, ['selfie'])
    const notify = await startOnline(id)
    await updateFeaturesAction(id, [])
    await switchTemplateAction(id, pricey)
    await notify('settlement')
    expect([(await wed(id)).paidAt, await owns(id, 'selfie'), await due(id)]).toEqual([null, true, 150_000])
  })

  it('bukti transfer: melunasi yang ditagih, fitur tidak bisa diubah selama diperiksa', async () => {
    const id = await make(cheap, ['qr'])
    const proof = await sendProof(id)
    expect(Number(proof.amount)).toBe(120_000)
    expect((await updateFeaturesAction(id, ['qr', 'selfie'])).success).toBe(false)
    expect(await as(admin, () => reviewTransferAction(proof.id, true))).toEqual({ success: true })
    expect([await due(id), await owns(id, 'qr')]).toEqual([0, true])
    await updateFeaturesAction(id, ['qr', 'selfie'])
    const extra = await sendProof(id)
    expect(Number(extra.amount)).toBe(20_000)
    expect(await as(admin, () => reviewTransferAction(extra.id, true))).toEqual({ success: true })
    expect([await due(id), await owns(id, 'selfie'), await paidSum(id)]).toEqual([0, true, 140_000])
    // Dibatalkan lalu ditandai lagi oleh admin: uangnya tidak tercatat dua kali
    await as(admin, () => setWeddingPaid(id, false))
    expect([await due(id), await paidSum(id)]).toEqual([140_000, 0])
    await as(admin, () => setWeddingPaid(id, true))
    expect([await due(id), await paidSum(id)]).toEqual([0, 140_000])
  })

  it('bukti untuk template murah ditolak setelah pindah ke yang lebih mahal, walau nominalnya tertutup fitur', async () => {
    const id = await make(cheap, ['qr', 'selfie'])
    const proof = await sendProof(id)
    await db.wedding.update({ where: { id }, data: { price: 130_000 } })
    expect((await as(admin, () => reviewTransferAction(proof.id, true))).success).toBe(false)
    expect(await due(id)).toBe(170_000)
  })

  it('tandai lunas untuk tambahan mencatat selisihnya saja, sekali', async () => {
    const id = await make(cheap)
    await as(admin, () => setWeddingPaid(id, true))
    await updateFeaturesAction(id, ['qr'])
    await as(admin, () => Promise.all([setWeddingPaid(id, true), setWeddingPaid(id, true)]))
    expect([await due(id), await owns(id, 'qr'), await paidSum(id)]).toEqual([0, true, 120_000])
  })

  it('template gratis: undangan terbit tanpa bayar, fiturnya tetap harus dibayar', async () => {
    const id = await make(free, ['selfie'])
    expect(await setPublishedAction(id, true)).toEqual({ success: true })
    expect([await due(id), await owns(id, 'selfie')]).toEqual([20_000, false])
    await (await startOnline(id))('settlement')
    expect([await due(id), await owns(id, 'selfie')]).toEqual([0, true])
  })
})

describe('bagian reseller', () => {
  const earned = async () => (await getBalance(resellerId)).earned
  const list = async (id: string, customerId?: string) => (await getWeddingsByReseller({ resellerId, ...(customerId ? { customerId } : {}) }, 1, 500)).items.find((w) => w.id === id)!

  it('pelanggan membayar penuh; 50% harga fitur masuk saldo setelah lunas, sekali saja', async () => {
    const before = await earned()
    const id = await make(cheap, ['qr', 'selfie'])
    expect(await due(id)).toBe(140_000)
    expect((await list(id)).commission).toEqual({ total: 60_000, settled: 0 })
    expect(await earned()).toBe(before)
    const notify = await startOnline(id)
    await Promise.all([notify('settlement'), notify('settlement')])
    expect(await earned() - before).toBe(60_000)
    await notify('refund')
    expect(await earned()).toBe(before)
  })

  it('fitur menyusul menambah saldo; pengembaliannya hanya menarik bagian fitur itu', async () => {
    const before = await earned()
    const id = await make(cheap)
    await (await startOnline(id))('settlement')
    await updateFeaturesAction(id, ['selfie'])
    expect((await list(id)).commission).toEqual({ total: 50_000, settled: 40_000 })
    const notify = await startOnline(id)
    await notify('settlement')
    expect(await earned() - before).toBe(50_000)
    await notify('refund')
    expect(await earned() - before).toBe(40_000)
  })

  it('dua pembayaran berbeda yang masuk bersamaan sama-sama dihitung', async () => {
    for (let i = 0; i < 8; i++) {
      const before = await earned()
      const id = await make(cheap)
      const base = await startOnline(id)
      await updateFeaturesAction(id, ['qr'])
      // Transaksi kedua hanya untuk fiturnya
      const externalId = `${weddingOrderId(id)}${++n}`
      await db.payment.create({ data: { resellerId, provider: 'midtrans', externalId, amount: 20_000, status: 'PENDING', payload: { weddingId: id, items: { base: 0, features: { qr: 20_000 } } } } })
      const paid = { order_id: externalId, status_code: '200', gross_amount: '20000.00', transaction_status: 'settlement' }
      await Promise.all([base('settlement'), applyTransactionStatus(paid), updateFeaturesAction(id, [])])
      expect([await due(id), await owns(id, 'qr'), await earned() - before]).toEqual([0, true, 50_000])
    }
  })

  it('bukti transfer dan tandai lunas menghitung hal yang sama, juga untuk template gratis', async () => {
    const before = await earned()
    const byProof = await make(free, ['qr'])
    const proof = await sendProof(byProof)
    await as(admin, () => reviewTransferAction(proof.id, true))
    expect(await earned() - before).toBe(10_000)
    const byAdmin = await make(cheap, ['qr'])
    await as(admin, () => setWeddingPaid(byAdmin, true))
    expect(await earned() - before).toBe(60_000)
    await as(admin, () => setWeddingPaid(byAdmin, false))
    expect(await earned() - before).toBe(10_000)
  })

  it('persen baru hanya untuk pilihan baru, dibulatkan ke bawah, dan dibatasi 0 sampai 100', async () => {
    const old = await make(cheap, ['qr'])
    await as(admin, async () => {
      for (const bad of [-1, 101, 12.5, NaN]) expect((await saveFeaturePricesAction({ qr: 20_000, selfie: 20_000 }, bad)).success).toBe(false)
      expect(await saveFeaturePricesAction({ qr: 19_999, selfie: 20_000 }, 30)).toEqual({ success: true })
    })
    const before = await earned()
    const id = await make(free, ['qr'])
    await (await startOnline(id))('settlement')
    expect(await earned() - before).toBe(5_999)
    await (await startOnline(old))('settlement')
    expect(await earned() - before).toBe(5_999 + 50_000)
  })

  it('transaksi lama yang fiturnya sudah dilepas tetap memberi bagian reseller', async () => {
    const before = await earned()
    const id = await make(free, ['selfie'])
    const notify = await startOnline(id)
    await updateFeaturesAction(id, [])
    await notify('settlement')
    expect([await owns(id, 'selfie'), await earned() - before]).toEqual([true, 10_000])
  })

  it('pelanggan tidak menerima angka maupun persen bagian resellernya', async () => {
    const id = await make(cheap, ['qr'])
    const scope = { resellerId, customerId: String(member.id) }
    for (const w of [await list(id, scope.customerId), await getWeddingById(scope, id)]) {
      expect(w!.commission).toEqual({ total: 0, settled: 0 })
      expect(JSON.stringify(w)).not.toMatch(/resellerPercent|\b(10000|40000|50000)\b/)
    }
    expect((await getWeddingById({ resellerId }, id))!.featureCommissions).toEqual({ qr: 10_000 })
  })

  it('undangan reseller tanpa pelanggan dipotong langsung; toko AA Printech tanpa komisi', async () => {
    expect(await featureTerms(resellerId, true)).toEqual({ prices: { qr: 20_000, selfie: 20_000 }, percent: 50 })
    expect(await featureTerms(resellerId, false)).toEqual({ prices: { qr: 10_000, selfie: 10_000 }, percent: 0 })
    const house = await db.reseller.create({ data: { businessName: `${RUN}-pusat`, slug: `${RUN}-pusat`, ownerId: String(admin.id) } })
    try {
      expect(await featureTerms(house.id, true)).toEqual({ prices: { qr: 20_000, selfie: 20_000 }, percent: 0 })
    } finally { await db.$executeRaw`delete from "Reseller" where id = ${house.id}` }
  })

  it('pelanggan yang menjadi reseller: fitur belum lunas memakai harga reseller, tanpa komisi ke reseller lama', async () => {
    const mover = await db.user.create({ data: { name: `Pindah ${RUN}`, email: `pindah@${RUN}.test`, role: 'MEMBER', tenantId: resellerId } })
    const id = (await as({ ...member, id: mover.id, email: mover.email }, () => make(cheap, ['qr'])))
    const res = await as(admin, () => updateUser(mover.id, { name: mover.name!, email: mover.email, role: 'RESELLER', businessName: `${RUN} pindah`, slug: `${RUN}-pindah` }))
    expect(res.success).toBe(true)
    const w = await wed(id)
    try {
      expect([w.price, w.commission, w.features[0].price, w.features[0].resellerPercent, w.features[0].paidAt]).toEqual([60_000, 0, 10_000, 0, null])
    } finally {
      await db.$executeRaw`delete from "Wedding" where id = ${id}`
      await db.$executeRaw`delete from "Reseller" where id = ${w.resellerId}`
    }
  })
})

describe('memakai fitur', () => {
  it('buku tamu hanya bisa diaktifkan dan dipakai selama QR Check-in lunas', async () => {
    const id = await make(cheap)
    await as(admin, () => setWeddingPaid(id, true))
    await setPublishedAction(id, true)
    const guest = await db.invitationGuest.create({ data: { weddingId: id, guestName: 'Budi', guestCode: `${RUN}-budi` } })
    expect((await renewCheckInLinkAction(id)).success).toBe(false)
    await updateFeaturesAction(id, ['qr'])
    expect((await renewCheckInLinkAction(id)).success).toBe(false)
    const notify = await startOnline(id)
    await notify('settlement')
    expect(await renewCheckInLinkAction(id)).toEqual({ success: true })
    const token = (await getCheckInToken(id))!
    expect(await getCheckInWedding(token)).not.toBeNull()
    expect(await guestForQr(id, guest.guestCode)).toMatchObject({ name: 'Budi' })
    await notify('refund')
    expect([await getCheckInWedding(token), await guestForQr(id, guest.guestCode)]).toEqual([null, null])
  })

  it('undangan gratis dengan fitur yang sudah dibayar tidak bisa dihapus sendiri', async () => {
    const id = await make(free, ['qr'])
    await (await startOnline(id))('settlement')
    expect((await deleteWeddingAction(id)).success).toBe(false)
    expect((await deleteWeddingAction(await make(free, ['qr']))).success).toBe(true)
  })
})

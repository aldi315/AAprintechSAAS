/**
 * INTEGRATION TEST — harga ganti template, nominal pembayaran, dan batas kiriman RSVP.
 * Server Action asli terhadap database test; yang ditiru hanya sesi, header, dan cache Next.js.
 */
import { createHash } from 'crypto'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanupTestData, createTestReseller, createTestWedding, getTestPrisma } from './helpers/test-db'

const state = vi.hoisted(() => ({ ctx: {} as Record<string, unknown>, ip: '1.1.1.1' }))
vi.mock('next/cache', () => ({ revalidatePath: () => {} }))
vi.mock('next/headers', () => ({ headers: async () => new Headers({ 'x-forwarded-for': state.ip }) }))
vi.mock('@/infrastructure/auth/authOptions', () => ({ authOptions: {} }))
vi.mock('@/lib/session', () => ({ requireSuperAdmin: async () => ({}) }))
vi.mock('@/lib/reseller-guard', () => ({
  requireReseller: async () => state.ctx,
  weddingScope: (ctx: { resellerId: string }) => ({ resellerId: ctx.resellerId }),
}))

import { saveBankAccountsAction } from '@/app/admin/settings/_actions/bank.actions'
import { switchTemplateAction } from '@/app/dashboard/weddings/_actions/schema.actions'
import { createGuestsAction, deleteGuestAction, markGuestSentAction, saveGuestMessageAction } from '@/app/dashboard/guests/_actions/guest.actions'
import { submitRsvpAction } from '@/app/invitation/[slug]/_actions/submit-rsvp.action'
import { getGuestCounts, getGuestsByReseller, getRsvpsByReseller } from '@/application/queries/guest.queries'
import { deleteUser } from '@/application/actions/user.actions'
import { reviewTransferAction } from '@/application/actions/transfer-review.actions'
import { POST as midtransWebhook } from '@/app/api/payments/midtrans/route'
import { checkPaymentAction } from '@/app/dashboard/weddings/[id]/bayar/_actions/payment.actions'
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

  describe('jawaban Midtrans saat status dicek', () => {
    const KEY = 'kunci-uji'
    beforeEach(() => {
      vi.stubEnv('MIDTRANS_SERVER_KEY', KEY)
      vi.stubEnv('NEXT_PUBLIC_MIDTRANS_CLIENT_KEY', 'client-uji')
      vi.spyOn(console, 'error').mockImplementation(() => {})
    })
    afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.restoreAllMocks() })
    const answer = (status: number, body: unknown) =>
      vi.stubGlobal('fetch', async () => new Response(JSON.stringify(body), { status }))
    const statusOf = async (id: string) => (await db.payment.findUniqueOrThrow({ where: { id } })).status
    const body = (order_id: string) => ({ order_id, gross_amount: '50000.00', status_code: '200', transaction_status: 'settlement' })
    const notify = (order_id: string, key = KEY) =>
      midtransWebhook(new Request('http://localhost/api', {
        method: 'POST',
        body: JSON.stringify({ ...body(order_id), signature_key: createHash('sha512').update(`${order_id}20050000.00${key}`).digest('hex') }),
      }))

    it('ditolak atau terganggu: transaksi tetap menunggu, termasuk milik orang lain', async () => {
      const other = await pay('midtrans', 'WED', 50_000)
      const payment = await pay('midtrans', 'WED', 50_000)
      for (const [code, reply] of [[403, { error: 'Access denied' }], [500, {}], [200, body('WED-lain-1')]] as const) {
        answer(code, reply)
        expect((await checkPaymentAction(payment.externalId!)).success).toBe(false)
        expect((await notify(payment.externalId!)).status).toBe(503)
      }
      expect(await statusOf(payment.id)).toBe('PENDING')
      expect(await statusOf(other.id)).toBe('PENDING')
      expect((await wedding()).paidAt).toBeNull()
    })

    it('belum memilih metode bayar: tetap menunggu', async () => {
      const payment = await pay('midtrans', 'WED', 50_000)
      answer(404, { status_code: '404' })
      expect(await checkPaymentAction(payment.externalId!)).toEqual({ success: true, status: 'PENDING' })
    })

    it('Signature Secret Key yang berbeda dari server key dipakai untuk memeriksa notifikasi', async () => {
      vi.stubEnv('MIDTRANS_SIGNATURE_KEY', 'kunci-tanda-tangan')
      vi.spyOn(console, 'warn').mockImplementation(() => {})
      const payment = await pay('midtrans', 'WED', 50_000)
      answer(200, body(payment.externalId!))
      expect((await notify(payment.externalId!)).status).toBe(403)
      expect((await wedding()).paidAt).toBeNull()
      expect((await notify(payment.externalId!, 'kunci-tanda-tangan')).status).toBe(200)
      expect((await wedding()).paidAt).not.toBeNull()
    })

    it('tiap transaksi memakai kunci mode-nya sendiri, dan kunci sandbox tidak bisa melunasi transaksi production', async () => {
      vi.stubEnv('SANDBOX_MIDTRANS_SERVER_KEY', 'kunci-sandbox')
      vi.spyOn(console, 'warn').mockImplementation(() => {})
      const hosts: string[] = []
      const serve = (id: string) => vi.stubGlobal('fetch', async (url: string) => {
        hosts.push(new URL(url).host)
        return Response.json(body(id))
      })
      const real = await pay('midtrans', 'WED', 50_000)
      serve(real.externalId!)
      expect((await notify(real.externalId!, 'kunci-sandbox')).status).toBe(403)
      expect((await wedding()).paidAt).toBeNull()

      const trial = await pay('midtrans-sandbox', 'WED', 50_000)
      serve(trial.externalId!)
      expect((await notify(trial.externalId!)).status).toBe(403)
      expect(hosts).toEqual([])
      expect((await notify(trial.externalId!, 'kunci-sandbox')).status).toBe(200)
      expect(hosts).toEqual(['api.sandbox.midtrans.com'])
      expect(await statusOf(trial.id)).toBe('PAID')
    })

    it('kunci belum dipasang: tanda tangan yang dihitung tanpa kunci ditolak', async () => {
      vi.stubEnv('MIDTRANS_SERVER_KEY', '')
      vi.spyOn(console, 'warn').mockImplementation(() => {})
      const payment = await pay('midtrans', 'WED', 50_000)
      expect((await notify(payment.externalId!, '')).status).toBe(403)
    })

    it('notifikasi sah melunasi undangan, tanda tangan palsu ditolak', async () => {
      const payment = await pay('midtrans', 'WED', 50_000)
      answer(200, body(payment.externalId!))
      expect((await notify(payment.externalId!, 'kunci-palsu')).status).toBe(403)
      expect((await wedding()).paidAt).toBeNull()
      expect((await notify(payment.externalId!)).status).toBe(200)
      expect((await wedding()).paidAt).not.toBeNull()
    })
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

describe('hapus pengguna', () => {
  const exists = async (id: string) => (await db.user.count({ where: { id } })) === 1
  const tenantOf = (ownerId: string) => db.reseller.count({ where: { ownerId } })

  it('reseller dengan toko kosong terhapus beserta tokonya', async () => {
    const r = await createTestReseller(`${SLUG}-kosong`)
    expect(await deleteUser(r.userId)).toEqual({ success: true })
    expect(await exists(r.userId)).toBe(false)
    expect(await tenantOf(r.userId)).toBe(0)
  })

  it('reseller yang masih punya data ditolak dan datanya utuh', async () => {
    const r = await createTestReseller(`${SLUG}-berisi`)
    const w = await createTestWedding(r.resellerId, cheap, `${SLUG}-berisi`)
    await db.payment.create({ data: { resellerId: r.resellerId, provider: 'midtrans', externalId: `X-${SLUG}`, amount: 1, payload: {} } })
    const res = await deleteUser(r.userId)
    expect(res.success).toBe(false)
    expect(res.error).toContain('1 undangan, 1 transaksi')
    expect(await exists(r.userId)).toBe(true)
    expect(await db.wedding.count({ where: { id: w.id } })).toBe(1)

    // Undangan yang baru ditandai terhapus tetap melindungi tokonya
    await db.payment.deleteMany({ where: { resellerId: r.resellerId } })
    await db.wedding.update({ where: { id: w.id }, data: { deletedAt: new Date() } })
    expect((await deleteUser(r.userId)).error).toContain('1 undangan')
    await db.wedding.deleteMany({ where: { id: w.id } })
  })

  it('pemilik toko utama tidak bisa dihapus', async () => {
    const r = await createTestReseller(`${SLUG}-admin`)
    await db.user.update({ where: { id: r.userId }, data: { role: 'SUPER_ADMIN' } })
    expect((await deleteUser(r.userId)).success).toBe(false)
    expect(await exists(r.userId)).toBe(true)
  })
})

describe('rekening transfer', () => {
  it('menyimpan nomor hasil salin dalam bentuk bersih, menyebut baris yang salah', async () => {
    const where = { key: 'payment.bankAccounts' }
    const before = await db.siteSetting.findUnique({ where })
    const good = { bank: 'BCA', number: '\u202A1234 5678\u201390\u202C', holder: 'Uji Coba' }
    try {
      expect(await saveBankAccountsAction([good])).toEqual({ success: true })
      const saved = JSON.parse((await db.siteSetting.findUniqueOrThrow({ where })).value)
      expect(saved).toEqual([{ ...good, number: '1234 5678-90' }])

      const res = await saveBankAccountsAction([good, { ...good, bank: 'BRI', number: '' }])
      expect(res.success).toBe(false)
      expect(res.error).toBe('Rekening ke-2 (BRI): Nomor rekening wajib diisi.')
    } finally {
      await db.siteSetting.deleteMany({ where })
      if (before) await db.siteSetting.create({ data: { key: before.key, value: before.value } })
    }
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

  it('setiap pilihan kehadiran tersimpan dan bisa disaring', async () => {
    await setWedding({ status: 'PUBLISHED' })
    state.ip = '3.3.3.3'
    for (const attendance of ['ATTENDING', 'NOT_ATTENDING', 'MAYBE'] as const) {
      expect(await submitRsvpAction({ weddingId, guestName: attendance, attendance, totalGuest: 1 })).toEqual({ success: true })
      const { items, stats } = await getRsvpsByReseller({ id: weddingId } as any, attendance)
      expect(items.map((r) => r.guestName)).toEqual([attendance])
      expect((await getRsvpsByReseller({ id: weddingId } as any, 'ALL', 1, 20, attendance.toLowerCase())).items.map((r) => r.guestName)).toContain(attendance)
      if (attendance === 'MAYBE') expect(stats).toMatchObject({ total: 3, attending: 1, notAttending: 1, maybe: 1 })
    }
  })
})

describe('tamu dari dashboard', () => {
  it('ditambahkan, menjawab lewat kodenya tanpa jadi ganda, lalu dihapus', async () => {
    await setWedding({ status: 'PUBLISHED' })
    state.ip = '4.4.4.4'
    expect(await createGuestsAction(weddingId, 'Dilla')).toMatchObject({ success: true, added: 1 })
    const guests = () => db.invitationGuest.findMany({ where: { weddingId } })
    const [guest] = await guests()
    expect(guest).toMatchObject({ guestName: 'Dilla', attendanceStatus: 'UNKNOWN' })

    expect(await submitRsvpAction({ weddingId, guestName: 'Dilla', guestCode: guest.guestCode, attendance: 'ATTENDING', totalGuest: 2 })).toEqual({ success: true })
    expect(await guests()).toMatchObject([{ id: guest.id, attendanceStatus: 'ATTENDING' }])
    expect(await deleteGuestAction(guest.id)).toEqual({ success: true })
    expect(await guests()).toEqual([])
  })
  it('banyak tamu sekaligus: urut seperti diketik, yang sudah ada dilewati', async () => {
    const scope = { resellerId }
    expect(await createGuestsAction(weddingId, '1. Budi Santoso, 0812-3456-7890\n\nIbu Ratna & Keluarga\nbudi santoso\nDrs. Agus, M.Pd')).toEqual({ success: true, added: 3, skipped: 1 })
    expect(await createGuestsAction(weddingId, 'Ibu Ratna & Keluarga\nAlumni 2010')).toMatchObject({ added: 1, skipped: 1 })
    const { items } = await getGuestsByReseller(scope, 1, 50, '', weddingId)
    // Nomor yang ikut tertempel tidak menjadi bagian nama
    expect(items.map((g) => g.guestName)).toEqual(['Alumni 2010', 'Budi Santoso', 'Ibu Ratna & Keluarga', 'Drs. Agus, M.Pd'])
    // Belum terbit: tautannya belum bisa dibuka tamu
    expect(items.every((g) => !g.canSend)).toBe(true)

    for (const text of ['', '081234567890', 'a'.repeat(101)]) {
      const before = await db.invitationGuest.count({ where: { weddingId } })
      expect((await createGuestsAction(weddingId, text)).success).toBe(false)
      expect(await db.invitationGuest.count({ where: { weddingId } })).toBe(before)
    }
    expect((await createGuestsAction('undangan-orang-lain', 'Budi')).success).toBe(false)
  })

  it('teks pengantar per undangan dan tanda sudah dikirim', async () => {
    await setWedding({ status: 'PUBLISHED' })
    await createGuestsAction(weddingId, 'Budi & Ani')
    const load = async (unsent = false) => (await getGuestsByReseller({ resellerId }, 1, 50, '', weddingId, unsent)).items
    const [guest] = await load()
    expect(guest.canSend).toBe(true)
    expect(guest.invitationUrl).toContain('?to=Budi%20%26%20Ani&code=')
    expect(guest.message).toContain('*Budi & Ani*')
    expect(guest.message).toContain(guest.invitationUrl)

    expect((await saveGuestMessageAction(weddingId, 'Halo [nama]')).success).toBe(false)
    expect((await saveGuestMessageAction(weddingId, 'Halo [nama], buka [link-undangan]')).success).toBe(true)
    expect((await load())[0].message).toBe(`Halo Budi & Ani, buka ${guest.invitationUrl}`)

    expect((await markGuestSentAction(guest.id, true)).success).toBe(true)
    expect(await load(true)).toEqual([])
    expect(await getGuestCounts({ resellerId }, weddingId)).toEqual({ total: 1, unsent: 0 })
    await markGuestSentAction(guest.id, false)
    expect(await load(true)).toHaveLength(1)
  })
  it('RSVP dari tautan umum: lebih dari satu tamu bisa mengisi, masing-masing mendapat kode', async () => {
    await setWedding({ status: 'PUBLISHED' })
    state.ip = '5.5.5.5'
    for (const guestName of ['Andi', 'Budi']) {
      expect(await submitRsvpAction({ weddingId, guestName, guestCode: '', attendance: 'ATTENDING', totalGuest: 1 })).toEqual({ success: true })
    }
    const codes = (await db.invitationGuest.findMany({ where: { weddingId } })).map((g) => g.guestCode)
    expect(codes).toHaveLength(2)
    expect(codes.every((code) => /^[0-9A-F]{10}$/.test(code))).toBe(true)
  })
})

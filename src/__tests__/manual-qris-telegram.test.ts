/**
 * INTEGRATION TEST — bukti bayar QRIS manual dan notifikasi Telegram terhadap database test.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanupTestData, createTestReseller, createTestWedding, getTestPrisma } from './helpers/test-db'

const state = vi.hoisted(() => ({ ctx: {} as Record<string, unknown> }))
vi.mock('next/cache', () => ({ revalidatePath: () => {} }))
vi.mock('next-auth', () => ({ getServerSession: async () => null }))
vi.mock('@/infrastructure/auth/authOptions', () => ({ authOptions: {} }))
vi.mock('@/infrastructure/storage/files', () => ({ saveFile: async (name: string) => `https://files.test/${name}` }))
vi.mock('@/lib/session', () => ({ requireSuperAdmin: async () => ({}) }))
vi.mock('@/lib/reseller-guard', () => ({
  requireReseller: async () => state.ctx,
  weddingScope: (ctx: { resellerId: string }) => ({ resellerId: ctx.resellerId }),
}))

import { submitTransferProofAction } from '@/app/dashboard/weddings/[id]/bayar/_actions/transfer.actions'
import { setMidtransModeAction, setPaymentMethodAction } from '@/app/admin/settings/_actions/payment-methods.actions'
import { createPaymentAction } from '@/app/dashboard/weddings/[id]/bayar/_actions/payment.actions'
import { setQrisActiveAction } from '@/app/admin/settings/_actions/qris.actions'
import { connectTelegramAction, disconnectTelegramAction, findTelegramChatsAction } from '@/app/admin/settings/_actions/telegram.actions'
import { reviewTransferAction } from '@/application/actions/transfer-review.actions'
import { applyTransactionStatus } from '@/lib/midtrans'

const SLUG = `qris-${Date.now()}`
const TOKEN = '123:token-uji'
const db = getTestPrisma() as any
let resellerId: string
let categoryId: string
let templateId: string
let weddingId: string
let n = 0
let sent: { url: string; body: any }[] = []
let reply: () => Response

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64')
const proof = (method: string, file = new File([PNG], 'bukti.png', { type: 'image/png' })) => {
  const fd = new FormData()
  for (const [k, v] of Object.entries({ weddingId, method, senderName: 'Uji Pengirim', senderBank: 'DANA' })) fd.set(k, v)
  fd.set('proof', file)
  return submitTransferProofAction(fd)
}
const payments = () => db.payment.findMany({ where: { resellerId, externalId: { startsWith: `TRF-${weddingId}-` } } })
const texts = () => sent.filter((s) => s.url.endsWith('/sendMessage')).map((s) => s.body.text as string)

beforeAll(async () => {
  categoryId = (await db.templateCategory.create({ data: { name: SLUG, slug: SLUG } })).id
  templateId = (await db.template.create({ data: { name: SLUG, themeConfig: {}, price: 50_000, resellerPrice: 50_000, categoryId } })).id
  const reseller = await createTestReseller(SLUG)
  resellerId = reseller.resellerId
  state.ctx = reseller.ctx as unknown as Record<string, unknown>
})
beforeEach(async () => {
  weddingId = (await createTestWedding(resellerId, templateId, `${SLUG}-${++n}`)).id
  await db.wedding.update({ where: { id: weddingId }, data: { price: 50_000 } })
  sent = []
  reply = () => Response.json({ ok: true, result: [] })
  vi.stubEnv('TELEGRAM_BOT_TOKEN', TOKEN)
  vi.stubGlobal('fetch', async (url: string, init: RequestInit) => { sent.push({ url, body: JSON.parse(String(init.body)) }); return reply() })
  await connectTelegramAction({ id: '-1001', name: 'Grup Admin' })
  sent = []
})
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.restoreAllMocks() })
afterAll(async () => {
  await db.siteSetting.deleteMany({ where: { key: { in: ['payment.qris', 'telegram.chat', 'payment.bankAccounts', 'payment.bankActive', 'payment.midtransActive', 'payment.midtransMode'] } } })
  await db.payment.deleteMany({ where: { resellerId } })
  await db.wedding.deleteMany({ where: { resellerId } })
  await db.template.delete({ where: { id: templateId } })
  await db.templateCategory.delete({ where: { id: categoryId } })
  await cleanupTestData([SLUG])
})

describe('QRIS manual', () => {
  it('bukti menunggu pemeriksaan, lalu lunas setelah admin mengonfirmasi; admin dikabari', async () => {
    expect(await proof('qris')).toEqual({ success: true })
    const [payment] = await payments()
    expect(payment).toMatchObject({ status: 'PENDING', payload: { method: 'qris', senderBank: 'DANA' } })
    expect((await db.wedding.findUnique({ where: { id: weddingId } })).paidAt).toBeNull()
    await vi.waitFor(() => expect(texts()).toHaveLength(1))
    expect(texts()[0]).toMatch(/Bukti bayar baru[\s\S]*Rp 50\.000[\s\S]*QRIS[\s\S]*\/admin\/invitations/)

    expect((await reviewTransferAction(payment.id, true)).success).toBe(true)
    expect((await db.wedding.findUnique({ where: { id: weddingId } })).paidAt).not.toBeNull()
  })

  it('QRIS dimatikan atau berkas bukan gambar: ditolak', async () => {
    expect((await proof('qris', new File(['halo'], 'bukti.png', { type: 'image/png' }))).success).toBe(false)
    await setQrisActiveAction(false)
    expect((await proof('qris')).success).toBe(false)
    await setQrisActiveAction(true)
    expect(await payments()).toHaveLength(0)
  })
})

describe('notifikasi Telegram', () => {
  it('Midtrans mengirim kabar dua kali bersamaan: admin dikabari sekali', async () => {
    const externalId = `WED-${weddingId}-${n}`
    await db.payment.create({ data: { resellerId, provider: 'midtrans', externalId, amount: 50_000, status: 'PENDING', payload: { weddingId } } })
    const status = { order_id: externalId, gross_amount: '50000.00', status_code: '200', transaction_status: 'settlement' }
    await Promise.all([applyTransactionStatus(status), applyTransactionStatus(status)])
    await vi.waitFor(() => expect(texts()).toHaveLength(1))
    await applyTransactionStatus(status)
    await new Promise((r) => setTimeout(r, 200))
    expect(texts()).toHaveLength(1)
  })

  it('Telegram gangguan: bukti tetap tersimpan dan token tidak masuk log', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.stubGlobal('fetch', async (url: string) => { throw new Error(`gagal ${url}`) })
    expect((await proof('qris')).success).toBe(true)
    await vi.waitFor(() => expect(log).toHaveBeenCalled())
    expect(JSON.stringify(log.mock.calls)).not.toContain(TOKEN)
    expect(JSON.stringify(await findTelegramChatsAction())).not.toContain(TOKEN)
  })

  it('dimatikan: tidak ada pesan', async () => {
    await disconnectTelegramAction()
    await proof('qris')
    await new Promise((r) => setTimeout(r, 200))
    expect(texts()).toHaveLength(0)
  })

  it('chat gagal dites tidak disimpan; daftar chat berisi nama', async () => {
    await disconnectTelegramAction()
    reply = () => Response.json({ ok: false, description: 'chat not found' }, { status: 400 })
    expect((await connectTelegramAction({ id: '5', name: 'X' })).success).toBe(false)
    expect(await db.siteSetting.findUnique({ where: { key: 'telegram.chat' } })).toBeNull()
    reply = () => Response.json({ ok: true, result: [{ message: { chat: { id: 7, first_name: 'Uji', username: 'uji' } } }, { message: { chat: { id: 7, first_name: 'Uji', username: 'uji' } } }] })
    expect(await findTelegramChatsAction()).toEqual({ success: true, chats: [{ id: '7', name: 'Uji (@uji)' }] })
  })
})

describe('saklar cara bayar', () => {
  it('transfer bank: ditolak saat dimatikan walau rekening ada, diterima lagi saat dinyalakan', async () => {
    const value = JSON.stringify([{ bank: 'BCA', number: '12345678', holder: 'Uji' }])
    await db.siteSetting.upsert({ where: { key: 'payment.bankAccounts' }, create: { key: 'payment.bankAccounts', value }, update: { value } })
    await setPaymentMethodAction('bank', false)
    expect((await proof('bank')).success).toBe(false)
    // Saklar lain tidak ikut mati
    expect((await proof('qris')).success).toBe(true)
    await setPaymentMethodAction('bank', true)
    expect((await proof('bank')).success).toBe(true)
  })

  it('Midtrans: tidak membuat transaksi saat dimatikan, dan cara bayar asing ditolak', async () => {
    vi.stubEnv('MIDTRANS_SERVER_KEY', 'kunci-uji')
    vi.stubEnv('NEXT_PUBLIC_MIDTRANS_CLIENT_KEY', 'client-uji')
    reply = () => Response.json({ token: 'snap-uji', redirect_url: 'https://contoh.test' })
    await setPaymentMethodAction('midtrans', false)
    sent = []
    expect((await createPaymentAction(weddingId)).success).toBe(false)
    expect(sent).toHaveLength(0)
    await setPaymentMethodAction('midtrans', true)
    expect(await createPaymentAction(weddingId)).toMatchObject({ success: true, token: 'snap-uji' })
    expect((await setPaymentMethodAction('toString' as never, true)).success).toBe(false)
  })

  it('mode Midtrans: kunci diperiksa dulu, dan sandbox hanya untuk Super Admin', async () => {
    const mode = async () => (await db.siteSetting.findUnique({ where: { key: 'payment.midtransMode' } }))?.value
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const urls: string[] = []
    let status = 401
    vi.stubGlobal('fetch', async (url: string) => {
      urls.push(url)
      return url.includes('/status') ? Response.json({ status_code: String(status) }, { status }) : Response.json({ token: 'snap-uji', redirect_url: 'https://contoh.test' })
    })
    // Kunci belum ada, lalu ditolak Midtrans: mode tidak berubah
    expect((await setMidtransModeAction('sandbox')).success).toBe(false)
    vi.stubEnv('SANDBOX_MIDTRANS_SERVER_KEY', 'kunci-sandbox')
    vi.stubEnv('SANDBOX_NEXT_PUBLIC_MIDTRANS_CLIENT_KEY', 'client-sandbox')
    expect((await setMidtransModeAction('sandbox')).success).toBe(false)
    expect(await mode()).toBeUndefined()
    status = 404
    expect((await setMidtransModeAction('sandbox')).success).toBe(true)

    expect((await createPaymentAction(weddingId)).success).toBe(false)
    const ctx = state.ctx
    state.ctx = { ...ctx, role: 'SUPER_ADMIN' }
    expect((await createPaymentAction(weddingId)).success).toBe(true)
    state.ctx = ctx
    expect(urls.at(-1)).toContain('https://app.sandbox.midtrans.com/')
    expect((await db.payment.findFirst({ where: { resellerId, externalId: { startsWith: `WED-${weddingId}-` } } }))?.provider).toBe('midtrans-sandbox')

    // Kunci sandbox di tempat kunci production tidak boleh dipakai
    vi.stubEnv('MIDTRANS_SERVER_KEY', 'SB-uji')
    vi.stubEnv('NEXT_PUBLIC_MIDTRANS_CLIENT_KEY', 'client-uji')
    expect((await setMidtransModeAction('production')).success).toBe(false)
    vi.stubEnv('MIDTRANS_SERVER_KEY', 'kunci-uji')
    expect((await setMidtransModeAction('production')).success).toBe(true)
    expect((await createPaymentAction(weddingId)).success).toBe(true)
    expect(urls.at(-1)).toContain('https://app.midtrans.com/')
  })
})

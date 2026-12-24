/**
 * INTEGRATION TEST — undangan tertutup setelah masa aktifnya habis, dan hanya admin yang bisa memperpanjangnya.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanupTestData, createTestReseller, createTestWedding, getTestPrisma } from './helpers/test-db'

const state = vi.hoisted(() => ({ ctx: {} as Record<string, unknown>, user: null as Record<string, unknown> | null, admin: true }))
vi.mock('next/cache', () => ({ revalidatePath: () => {} }))
vi.mock('next/headers', () => ({ headers: async () => new Headers() }))
vi.mock('@/infrastructure/auth/authOptions', () => ({ authOptions: {} }))
vi.mock('@/lib/session', () => ({
  requireSuperAdmin: async () => { if (!state.admin) throw new Error('UNAUTHORIZED') },
  getSession: async () => (state.user ? { user: state.user } : null),
}))
vi.mock('@/lib/reseller-guard', () => ({
  requireReseller: async () => state.ctx,
  weddingScope: (ctx: { resellerId: string }) => ({ resellerId: ctx.resellerId }),
}))
vi.mock('@/presentation/invitation/renderer/InvitationRenderer', () => ({ InvitationRenderer: () => null }))
vi.mock('@/app/invitation/[slug]/LiveInvitation', () => ({ LiveInvitation: () => null }))

import InvitationPage, { generateMetadata } from '@/app/invitation/[slug]/page'
import { GET as ogImage } from '@/app/invitation/[slug]/og/route'
import { submitRsvpAction } from '@/app/invitation/[slug]/_actions/submit-rsvp.action'
import { saveEventsAction } from '@/app/dashboard/weddings/_actions/event.actions'
import { extendWedding } from '@/application/actions/wedding.actions'
import { getGuestsByReseller } from '@/application/queries/guest.queries'
import { OrderSchema } from '@/lib/order-form'
import { extendFrom, hasEnded, isExpired } from '@/lib/active-period'

const SLUG = `aktif-${Date.now()}`
const db = getTestPrisma()
let resellerId: string
let categoryId: string
let templateId: string
let id: string
let slug: string
let n = 0
const months = (count: number) => { const d = new Date(); d.setUTCMonth(d.getUTCMonth() + count); return d }
const day = (count: number) => months(count).toISOString().slice(0, 10)
const read = () => db.wedding.findFirstOrThrow({ where: { id } })
const set = (data: Record<string, unknown>) => db.wedding.update({ where: { id }, data })
const event = (date: string) => ({ name: 'Resepsi', date, startTime: '10:00' })
const save = (date: string) => saveEventsAction({ weddingId: id, timezone: 'Asia/Jakarta', events: [event(date)] })
/** Yang dilihat pembuka tautan: isi undangan (<main>) atau halaman tertutup */
const open = async () => {
  const page = await InvitationPage({ params: Promise.resolve({ slug }), searchParams: Promise.resolve({}) }) as unknown as { type: unknown; props: { title?: string } }
  return page.type === 'main' ? 'terbuka' : page.props.title
}
const CLOSED = 'Masa Aktif Undangan Sudah Berakhir'

beforeAll(async () => {
  categoryId = (await db.templateCategory.create({ data: { name: SLUG, slug: SLUG } })).id
  templateId = (await db.template.create({ data: { name: SLUG, themeConfig: {}, price: 1, resellerPrice: 1, categoryId } })).id
  const reseller = await createTestReseller(SLUG)
  resellerId = reseller.resellerId
  state.ctx = reseller.ctx as unknown as Record<string, unknown>
})
beforeEach(async () => {
  id = (await createTestWedding(resellerId, templateId, `${SLUG}-${++n}`)).id
  slug = (await read()).slug
  await db.weddingEvent.deleteMany({ where: { weddingId: id } })
  await set({ price: 50_000, paidAt: months(-8), status: 'PUBLISHED', publishedAt: months(-8) })
  state.user = null
  state.admin = true
  state.ctx = { ...state.ctx, role: 'RESELLER' }
})
afterAll(async () => {
  await db.wedding.deleteMany({ where: { resellerId } })
  await db.template.delete({ where: { id: templateId } })
  await db.templateCategory.delete({ where: { id: categoryId } })
  await cleanupTestData([SLUG])
})

describe('tamu', () => {
  it('tidak bisa membuka, melihat pratinjau, atau mengisi RSVP setelah masa aktif habis', async () => {
    expect(await open()).toBe(CLOSED)
    const meta = await generateMetadata({ params: Promise.resolve({ slug }), searchParams: Promise.resolve({}) })
    expect(meta).toEqual({ title: 'Masa aktif undangan sudah berakhir', robots: { index: false } })
    expect((await ogImage(new Request('http://x'), { params: Promise.resolve({ slug }) })).status).toBe(404)
    expect((await submitRsvpAction({ weddingId: id, guestName: 'Tamu', attendance: 'ATTENDING', totalGuest: 1 })).success).toBe(false)
    expect((await read()).viewCount).toBe(0)
  })

  it('tetap bisa membuka undangan yang masih aktif, gratis, atau terbit sebelum masa aktif dicatat', async () => {
    for (const data of [{ publishedAt: months(-2) }, { publishedAt: null }, { publishedAt: months(-30), price: 0 }]) {
      await set({ price: 50_000, ...data })
      expect(await open()).toBe('terbuka')
    }
    await set({ price: 50_000, publishedAt: months(-2) })
    expect((await submitRsvpAction({ weddingId: id, guestName: 'Tamu', attendance: 'ATTENDING', totalGuest: 1 })).success).toBe(true)
  })

  it('acara yang baru lewat menjaga undangan tetap terbuka selama 1 bulan', async () => {
    const at = new Date(Date.now() - 10 * 86_400_000)
    await db.weddingEvent.create({ data: { weddingId: id, name: 'Resepsi', startTime: at } })
    expect(await open()).toBe('terbuka')
  })
})

it('admin, reseller pengelola, dan pelanggan pemilik masih bisa melihat isinya; akun lain tidak', async () => {
  const cases: [Record<string, unknown>, string][] = [
    [{ role: 'SUPER_ADMIN' }, 'terbuka'],
    [{ role: 'RESELLER', resellerId }, 'terbuka'],
    [{ role: 'RESELLER', resellerId: 'lain' }, CLOSED],
    [{ role: 'MEMBER', id: 'lain' }, CLOSED],
  ]
  for (const [user, seen] of cases) {
    state.user = user
    expect(await open()).toBe(seen)
  }
})

it('tombol kirim undangan hilang dari daftar tamu', async () => {
  await db.invitationGuest.create({ data: { weddingId: id, guestName: 'Tamu', guestCode: slug } })
  const canSend = async () => (await getGuestsByReseller({ resellerId } as never, 1, 10, '', id)).items[0].canSend
  expect(await canSend()).toBe(false)
  await set({ publishedAt: months(-2) })
  expect(await canSend()).toBe(true)
})

describe('reseller dan pelanggan tidak bisa memperpanjang sendiri', () => {
  it('jadwal baru ditolak setelah masa aktif habis', async () => {
    for (const role of ['RESELLER', 'MEMBER']) {
      state.ctx = { ...state.ctx, role }
      expect((await save(day(3))).success).toBe(false)
    }
    expect(await open()).toBe(CLOSED)
  })

  it('tanggal karangan yang terlalu jauh ditolak, dihitung dari tanggal terbit', async () => {
    await set({ publishedAt: months(-4) })
    expect((await save(day(23))).success).toBe(false)
    expect((await save('2199-01-01')).success).toBe(false)
    expect((await save(day(6))).success).toBe(true)
    await set({ status: 'DRAFT', publishedAt: null, paidAt: null })
    expect((await save(day(26))).success).toBe(false)
    expect((await save(day(23))).success).toBe(true)
  })

  it('form pesanan juga menolak tanggal lebih dari 2 tahun lagi', () => {
    const order = (date: string) => ({
      kind: 'wedding', timezone: 'Asia/Jakarta', templateId: 'x', customerName: 'Budi', whatsapp: '081298765432',
      people: [{ fullName: 'Andi Pratama' }, { fullName: 'Sinta Maharani' }], events: [{ ...event(date), location: 'Gedung' }],
    })
    const messages = (date: string) => OrderSchema.safeParse(order(date)).error?.issues.map((i) => i.message).filter((m) => m.includes('2 tahun')) ?? []
    expect(messages(day(26))).toHaveLength(1)
    expect(messages(day(20))).toHaveLength(0)
  })

  it('perpanjangan hanya untuk Super Admin', async () => {
    state.admin = false
    await expect(extendWedding(id, 3, null)).rejects.toThrow()
    expect((await read()).extendedUntil).toBeNull()
  })
})

describe('admin', () => {
  it('memperpanjang dari hari ini bila sudah berakhir, lalu undangan terbuka lagi', async () => {
    expect((await extendWedding(id, 3, null)).success).toBe(true)
    const until = (await read()).extendedUntil!
    expect(Math.abs(until.getTime() - extendFrom(null, 3).getTime())).toBeLessThan(10_000)
    expect(await open()).toBe('terbuka')
  })

  it('memperpanjang dari tanggal berakhir bila masih aktif', async () => {
    const publishedAt = new Date('2026-12-01T05:00:00Z')
    await set({ publishedAt })
    vi.useFakeTimers({ now: new Date('2027-01-10T05:00:00Z'), toFake: ['Date'] })
    try {
      expect((await extendWedding(id, 1, null)).success).toBe(true)
    } finally {
      vi.useRealTimers()
    }
    expect((await read()).extendedUntil?.toISOString()).toBe('2027-07-01T05:00:00.000Z')
  })

  it('klik ganda tidak memperpanjang dua kali, dan perpanjangan bisa dibatalkan', async () => {
    const results = await Promise.all([extendWedding(id, 3, null), extendWedding(id, 3, null)])
    expect(results.filter((r) => r.success)).toHaveLength(1)
    const until = (await read()).extendedUntil!.toISOString()
    expect((await extendWedding(id, 3, null)).success).toBe(false)
    expect((await extendWedding(id, null, until)).success).toBe(true)
    expect(await open()).toBe(CLOSED)
  })

  it('menolak lama yang tidak ada di pilihan dan undangan tanpa batas masa aktif', async () => {
    expect((await extendWedding(id, 600, null)).success).toBe(false)
    await set({ price: 0 })
    expect((await extendWedding(id, 3, null)).success).toBe(false)
  })

  it('bebas mengatur jadwal', async () => {
    state.ctx = { ...state.ctx, role: 'SUPER_ADMIN' }
    expect((await save(day(30))).success).toBe(true)
  })
})

it('hari terakhir masih aktif sampai tengah malam WIB', () => {
  const until = '2027-06-24T03:00:00Z'
  expect(hasEnded(until, Date.parse('2027-06-24T16:59:00Z'))).toBe(false)
  expect(hasEnded(until, Date.parse('2027-06-24T17:01:00Z'))).toBe(true)
  expect(hasEnded(null)).toBe(false)
  expect(isExpired({ price: 1, publishedAt: null, extendedUntil: null, events: [] })).toBe(false)
})

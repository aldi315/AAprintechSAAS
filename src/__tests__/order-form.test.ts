/** INTEGRATION TEST — form pemesanan publik sampai menjadi undangan. */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { cleanupTestData, createTestReseller, getTestPrisma } from './helpers/test-db'

const state = vi.hoisted(() => ({ ip: '1.1.1.1', admin: true, tenant: '' }))
vi.mock('next/cache', () => ({ revalidatePath: () => {} }))
vi.mock('next/headers', () => ({ headers: async () => new Headers({ 'x-forwarded-for': state.ip }) }))
vi.mock('@/lib/maintenance', () => ({ isMaintenanceMode: async () => false }))
vi.mock('@/lib/session', () => ({ requireSuperAdmin: async () => { if (!state.admin) throw new Error('ditolak') } }))
vi.mock('@/application/queries/wedding.queries', () => ({
  getPlatformTenant: async () => ({ id: state.tenant, slug: 'x' }),
  invoiceFor: async () => ({ price: 65000, commission: 0 }),
}))

import { createFromOrderAction, deleteOrderAction } from '@/app/admin/orders/_actions/order.actions'
import { submitOrderAction } from '@/app/form/_actions/order.actions'
import { getOrders } from '@/application/queries/order.queries'
import { instagramHandle, type OrderInput } from '@/lib/order-form'

/** Selalu tahun depan: tanggal acara tidak boleh lewat atau lebih dari 2 tahun lagi */
const DATE = `${new Date().getUTCFullYear() + 1}-05-04`

const RUN = `pesanan-${Date.now()}`
const db = getTestPrisma()
let categoryId: string
let templateId: string
let singleId: string

const input = (over: Partial<OrderInput> = {}): OrderInput => ({
  customerName: RUN, whatsapp: '0812-3456-7890', kind: 'wedding', templateId,
  people: [
    { fullName: `Muhammad ${RUN}`, nickname: 'Andi', parents: 'Putra pertama dari Bapak A & Ibu B', instagram: 'https://www.instagram.com/andi.p/?hl=id' },
    { fullName: 'Sinta Maharani', nickname: '', parents: '', instagram: '' },
  ],
  timezone: 'Asia/Makassar',
  events: [
    { name: 'Akad Nikah', date: DATE, startTime: '08:00', endTime: '', location: 'Masjid Raya', mapsUrl: '' },
    { name: 'Resepsi', date: DATE, startTime: '11:00', endTime: '14:00', location: 'Gedung', mapsUrl: 'https://maps.app.goo.gl/x' },
  ],
  accounts: [{ bankName: 'BRI', accountNumber: '999 888', accountName: 'Andi' }, { bankName: '', accountNumber: '', accountName: '' }],
  giftAddress: 'Jl. Mawar 1', giftRecipient: 'Ibu B', giftWhatsapp: '081298765432', note: '',
  ...over,
})
const sections = [
  { id: 'a', type: 'couple_premium', enabled: true, props: { groomParents: 'Bapak Lorem', brideParents: 'Bapak Dolor', groomImage: 'foto.jpg' } },
  { id: 'b', type: 'gift_premium', enabled: true, props: { accounts: [{ accountNumber: '1234567890' }], giftAddress: 'contoh' } },
  { id: 'c', type: 'closing_premium', enabled: true, props: { groomFamily: 'Bpk. Lorem', message: 'Terima kasih' } },
]
const orders = () => db.invitationOrder.findMany({ where: { customerName: RUN }, orderBy: { createdAt: 'desc' } })
let hop = 0
const send = (over?: Partial<OrderInput>) => { state.ip = `9.9.9.${++hop}`; return submitOrderAction(input(over)) }

beforeAll(async () => {
  categoryId = (await db.templateCategory.create({ data: { name: RUN, slug: RUN } })).id
  const make = async (name: string) => (await db.template.create({ data: { name, themeConfig: { version: 1, theme: {}, sections }, price: 1, resellerPrice: 1, categoryId } })).id
  templateId = await make(RUN)
  singleId = await make(`Birthday ${RUN}`)
  state.tenant = (await createTestReseller(RUN)).resellerId
})
afterAll(async () => {
  await db.invitationOrder.deleteMany({ where: { customerName: RUN } })
  await db.wedding.deleteMany({ where: { resellerId: state.tenant } })
  await db.template.deleteMany({ where: { categoryId } })
  await db.templateCategory.delete({ where: { id: categoryId } })
  await cleanupTestData([RUN])
})

describe('kirim form', () => {
  it('isian yang salah ditolak dengan nama kolomnya', async () => {
    const [groom, bride] = input().people
    const [akad] = input().events
    const cases: [Partial<OrderInput>, string][] = [
      [{ whatsapp: '123' }, 'whatsapp'],
      [{ people: [{ ...groom, fullName: ' ' }, bride] }, 'people.0.fullName'],
      [{ people: [groom] }, 'people.1.fullName'],
      [{ people: [groom, { ...bride, instagram: 'https://tiktok.com/@a' }] }, 'people.1.instagram'],
      [{ events: [{ ...akad, date: '2020-01-01' }] }, 'events.0.date'],
      [{ events: [{ ...akad, endTime: '07:00' }] }, 'events.0.endTime'],
      [{ events: [{ ...akad, mapsUrl: 'javascript:alert(1)' }] }, 'events.0.mapsUrl'],
      [{ accounts: [{ bankName: 'BCA', accountNumber: '', accountName: 'A' }] }, 'accounts.0.accountNumber'],
      [{ templateId: 'tidak-ada' }, 'templateId'],
    ]
    for (const [over, field] of cases) expect(await send(over), field).toMatchObject({ success: false, field })
    expect(await orders()).toHaveLength(0)
  })

  it('robot diabaikan, dan satu alamat dibatasi 5 kiriman', async () => {
    expect((await submitOrderAction(input(), 'spam')).success).toBe(true)
    expect(await orders()).toHaveLength(0)
    state.ip = '8.8.8.8'
    const results = []
    for (let i = 0; i < 6; i++) results.push((await submitOrderAction(input())).success)
    expect(results).toEqual([true, true, true, true, true, false])
    await db.invitationOrder.deleteMany({ where: { customerName: RUN } })
  })
})

describe('jadikan undangan', () => {
  it('isian masuk ke undangan dan data contoh template hilang', async () => {
    expect(await send()).toEqual({ success: true, title: 'Andi & Sinta Maharani' })
    const [order] = await orders()
    expect(order.whatsapp).toBe('6281234567890')

    // Klik ganda: hanya satu undangan yang dibuat
    const results = await Promise.all([1, 2, 3].map(() => createFromOrderAction(order.id, templateId)))
    const ok = results.filter((r) => r.success)
    expect(ok).toHaveLength(1)
    expect(await db.wedding.count({ where: { resellerId: state.tenant } })).toBe(1)

    const w = await db.wedding.findFirstOrThrow({ where: { id: (ok[0] as { id: string }).id }, include: { events: { orderBy: { startTime: 'asc' } } } })
    expect(w).toMatchObject({ groomName: 'Andi', brideName: 'Sinta Maharani', status: 'DRAFT', price: 65000, timezone: 'Asia/Makassar' })
    expect(w.events.map((e) => [e.name, e.startTime.toISOString(), e.endTime?.toISOString()])).toEqual([
      ['Akad Nikah', `${DATE}T00:00:00.000Z`, undefined],
      ['Resepsi', `${DATE}T03:00:00.000Z`, `${DATE}T06:00:00.000Z`],
    ])
    const [couple, gift, closing] = (w.customConfig as unknown as { sections: typeof sections }).sections
    expect(couple.props).toMatchObject({ groomFullName: `Muhammad ${RUN}`, groomParents: 'Putra pertama dari Bapak A & Ibu B', groomInstagram: 'andi.p', brideParents: '', groomImage: 'foto.jpg' })
    expect(gift).toMatchObject({ enabled: true, props: { accounts: [{ accountNumber: '999 888' }], giftAddress: 'Jl. Mawar 1\nWhatsApp: +62 812-9876-5432' } })
    expect(closing.props).toMatchObject({ groomFamily: '', message: 'Terima kasih' })
  })

  it('daftar: baru, sudah dibuat, dan kembali baru bila undangannya dihapus', async () => {
    const list = async (f: 'baru' | 'dibuat' | 'semua') => (await getOrders(null, f, RUN, 1)).total
    expect([await list('baru'), await list('dibuat'), await list('semua')]).toEqual([0, 1, 1])
    await db.wedding.updateMany({ where: { resellerId: state.tenant }, data: { deletedAt: new Date() } })
    expect([await list('baru'), await list('dibuat')]).toEqual([1, 0])
    expect((await getOrders(null, 'semua', '081234567890', 1)).items.some((o) => o.customerName === RUN)).toBe(true)
    // Slug lama masih dipegang undangan yang dihapus, jadi dipakai slug berikutnya
    const [order] = await orders()
    expect((await createFromOrderAction(order.id, templateId)).success).toBe(true)
    expect([await list('baru'), await list('dibuat')]).toEqual([0, 1])
  })

  it('acara satu nama tanpa hadiah: bagian hadiah dimatikan, template dua nama ditolak', async () => {
    const { people, events } = input()
    await send({ kind: 'birthday', templateId: '', people: [people[0]], events: [events[0]], accounts: [], giftAddress: '' })
    const [order] = await orders()
    expect((await createFromOrderAction(order.id, templateId)).success).toBe(false)
    expect((await createFromOrderAction(order.id, '')).success).toBe(false)
    const res = await createFromOrderAction(order.id, singleId)
    const w = await db.wedding.findFirstOrThrow({ where: { id: (res as { id: string }).id } })
    expect(w).toMatchObject({ groomName: `Muhammad ${RUN}`, brideName: '' })
    expect((w.customConfig as unknown as { sections: typeof sections }).sections[1]).toMatchObject({ enabled: false, props: { accounts: [] } })
  })

  it('hanya Super Admin yang bisa membuat dan menghapus', async () => {
    const [order] = await orders()
    state.admin = false
    await expect(createFromOrderAction(order.id, singleId)).rejects.toThrow()
    await expect(deleteOrderAction(order.id)).rejects.toThrow()
    state.admin = true
    expect(await deleteOrderAction(order.id)).toEqual({ success: true })
    expect((await orders()).some((o) => o.id === order.id)).toBe(false)
  })
})

it('akun Instagram dibaca dari berbagai bentuk', () => {
  expect(['@andi', 'andi_1', 'instagram.com/andi.p', 'https://instagram.com/andi/', 'andi pratama', ''].map(instagramHandle)).toEqual(['andi', 'andi_1', 'andi.p', 'andi', '', ''])
})

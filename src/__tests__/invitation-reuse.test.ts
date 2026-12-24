/** INTEGRATION TEST — undangan yang sudah dibayar atau terbit tidak bisa dipakai ulang untuk orang atau acara lain. */
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanupTestData, createTestReseller, createTestWedding, getTestPrisma } from './helpers/test-db'

const state = vi.hoisted(() => ({ ctx: {} as Record<string, unknown> }))
vi.mock('next/cache', () => ({ revalidatePath: () => {} }))
vi.mock('@/infrastructure/auth/authOptions', () => ({ authOptions: {} }))
vi.mock('@/lib/telegram', () => ({ notifyAdmin: () => {}, rupiah: String }))
vi.mock('@/lib/reseller-guard', () => ({
  requireReseller: async () => state.ctx,
  weddingScope: (ctx: { resellerId: string }) => ({ resellerId: ctx.resellerId }),
}))

import { createWeddingAction, updateWeddingAction } from '@/app/dashboard/weddings/_actions/wedding.actions'
import { switchTemplateAction, updateSchemaAction } from '@/app/dashboard/weddings/_actions/schema.actions'
import { saveEventsAction } from '@/app/dashboard/weddings/_actions/event.actions'
import { foreignName } from '@/lib/invitation-lock'

const RUN = `reuse-${Date.now()}`
const db = getTestPrisma()
const templates: Record<string, string> = {}
let resellerId = '', categoryId = '', id = '', slug = ''
let n = 0
const as = (role: string) => { state.ctx = { ...state.ctx, role } }
const read = () => db.wedding.findUniqueOrThrow({ where: { id }, include: { events: true } })
const set = (data: Record<string, unknown>) => db.wedding.update({ where: { id }, data })
const form = (fields: Record<string, string>) => { const f = new FormData(); for (const [k, v] of Object.entries(fields)) f.set(k, v); return f }
const paid = { paidAt: new Date(), status: 'DRAFT' as const, publishedAt: null }
const live = { paidAt: new Date(), status: 'PUBLISHED' as const, publishedAt: new Date() }
const section = (type: string, props: Record<string, unknown>) => ({ id: type, type, enabled: true, props })

beforeAll(async () => {
  categoryId = (await db.templateCategory.create({ data: { name: RUN, slug: RUN } })).id
  for (const [key, name, active] of [['wedding', `Premium ${RUN}`, true], ['other', `Floral ${RUN}`, true], ['birthday', `Birthday ${RUN}`, true], ['hidden', `Lama ${RUN}`, false]] as const) {
    templates[key] = (await db.template.create({ data: { name, categoryId, price: 50_000, resellerPrice: 50_000, active, themeConfig: { version: 1, theme: {}, sections: [] } } })).id
  }
  const reseller = await createTestReseller(RUN)
  resellerId = reseller.resellerId
  state.ctx = reseller.ctx as unknown as Record<string, unknown>
})
beforeEach(async () => {
  slug = `${RUN}-${++n}`
  id = (await createTestWedding(resellerId, templates.wedding, slug)).id
  await set({ price: 50_000, groomName: 'Andi', brideName: 'Sinta', customConfig: { version: 1, theme: {}, sections: [section('couple_premium', { groomFullName: 'Andi Pratama', brideFullName: '' }), section('hero_kencana', { title: '' }), section('closing_premium', { names: '', message: 'Terima kasih' })] } })
  as('RESELLER')
})
afterAll(async () => {
  await db.wedding.deleteMany({ where: { resellerId } })
  await db.template.deleteMany({ where: { categoryId } })
  await db.templateCategory.delete({ where: { id: categoryId } })
  await cleanupTestData([RUN])
})

describe('nama dan alamat', () => {
  it('bebas selama belum dibayar dan belum terbit', async () => {
    expect((await updateWeddingAction(id, form({ groomName: 'Budi', brideName: 'Citra', slug: `${slug}-b` }))).success).toBe(true)
    expect(await read()).toMatchObject({ groomName: 'Budi', brideName: 'Citra', slug: `${slug}-b` })
  })

  for (const role of ['RESELLER', 'MEMBER']) {
    it(`${role}: sudah dibayar = nama terkunci, sudah terbit = alamat juga`, async () => {
      as(role)
      await set(paid)
      expect((await updateWeddingAction(id, form({ groomName: 'Budi' }))).success).toBe(false)
      expect((await updateWeddingAction(id, form({ brideName: 'Citra' }))).success).toBe(false)
      expect((await updateWeddingAction(id, form({ groomName: 'Andi', brideName: 'Sinta', slug: `${slug}-c` }))).success).toBe(true)
      await set(live)
      expect((await updateWeddingAction(id, form({ slug }))).success).toBe(false)
      // Ditarik admin menjadi draft: tetap pernah terbit
      await set({ status: 'DRAFT' })
      expect((await updateWeddingAction(id, form({ slug }))).success).toBe(false)
      expect(await read()).toMatchObject({ groomName: 'Andi', brideName: 'Sinta', slug: `${slug}-c` })
    })
  }

  it('undangan gratis yang sudah terbit ikut terkunci, admin tetap bisa membetulkan', async () => {
    await set({ price: 0, paidAt: null, status: 'PUBLISHED', publishedAt: new Date() })
    expect((await updateWeddingAction(id, form({ groomName: 'Budi' }))).success).toBe(false)
    as('SUPER_ADMIN')
    expect((await updateWeddingAction(id, form({ groomName: 'Andy', slug: `${slug}-admin` }))).success).toBe(true)
  })

  it('alamat dan nama yang tidak wajar ditolak', async () => {
    for (const [field, value] of [['slug', 'Ada Spasi'], ['slug', '../admin'], ['slug', ''], ['groomName', ' '], ['brideName', ''], ['timezone', 'Mars/Base']]) {
      expect((await updateWeddingAction(id, form({ [field]: value }))).success).toBe(false)
    }
  })
})

describe('nama di desain', () => {
  const save = (type: string, props: Record<string, unknown>) => updateSchemaAction({ weddingId: id, sections: [section(type, props)] })

  it('tidak bisa diganti ke orang lain setelah dibayar', async () => {
    expect((await save('couple_premium', { groomFullName: 'Andi Pratama' })).success).toBe(true)
    await set(paid)
    for (const [type, props] of [
      ['couple_premium', { groomFullName: 'Budi Santoso' }],
      ['couple_premium', { brideFullName: 'Citra Dewi' }],
      ['cover_premium', { groomName: 'Budi' }],
      ['closing_premium', { names: 'Budi & Citra' }],
      ['hero_kencana', { title: 'Budi & Citra' }],
      ['cover_minimalist', { title: 'Budi\n&\nCitra' }],
    ] as const) expect((await save(type, props)).success, JSON.stringify(props)).toBe(false)
  })

  it('isi lain, gelar, dan nama lengkap orang yang sama tetap bisa diedit', async () => {
    await set(live)
    for (const [type, props] of [
      ['couple_premium', { groomFullName: 'Dr. Andi Pratama, S.T.', brideFullName: 'Sinta Ayu Lestari', groomParents: 'Putra Bapak Joko' }],
      ['closing_premium', { names: 'Andi & Sinta', message: 'Sampai jumpa' }],
      ['hero_kencana', { title: 'The Wedding of Andi & Sinta' }],
      ['cover_premium', { title: 'Undangan Pernikahan', groomName: '' }],
    ] as const) expect((await save(type, props)).error, JSON.stringify(props)).toBeUndefined()
  })

  it('panggilan yang tidak ada di nama lengkap tidak menghalangi gelar', () => {
    const w = { groomName: 'Kiki', brideName: '' }
    const old = [section('couple_premium', { groomFullName: 'Muhammad Rizky' })]
    expect(foreignName([section('couple_premium', { groomFullName: 'Muhammad Rizky, S.T.' })], old, w)).toBeNull()
    expect(foreignName([section('couple_premium', { groomFullName: 'Bayu Saputra' })], old, w)).toBe('Bayu Saputra')
  })
})

describe('jadwal acara', () => {
  const at = (days: number) => new Date(Date.now() + days * 86_400_000)
  const day = (days: number) => new Date(at(days).getTime() + 7 * 3_600_000).toISOString().slice(0, 10)
  const save = (days: number | null) => saveEventsAction({
    weddingId: id, timezone: 'Asia/Jakarta',
    events: days === null ? [] : [{ name: 'Resepsi', date: day(days), startTime: '10:00', endTime: '', location: 'Aula', mapsUrl: '' }],
  })

  it('boleh diundur sebelum acara, terkunci setelah semua acara selesai', async () => {
    expect((await save(5)).success).toBe(true)
    await set(live)
    expect((await save(30)).success).toBe(true)
    await db.weddingEvent.updateMany({ where: { weddingId: id }, data: { startTime: at(-10) } })
    expect((await save(20)).success).toBe(false)
    expect((await save(null)).success).toBe(false)
    expect((await read()).events).toHaveLength(1)
    as('SUPER_ADMIN')
    expect((await save(20)).success).toBe(true)
  })
})

describe('template', () => {
  it('setelah dibayar hanya bisa pindah ke jenis acara yang sama', async () => {
    await set(paid)
    expect((await switchTemplateAction(id, templates.birthday)).success).toBe(false)
    expect((await switchTemplateAction(id, templates.other)).success).toBe(true)
  })

  it('template yang disembunyikan admin tidak bisa dipakai', async () => {
    expect((await switchTemplateAction(id, templates.hidden)).success).toBe(false)
    as('MEMBER')
    const res = await createWeddingAction(form({ groomName: 'Andi', brideName: 'Sinta', slug: `${slug}-baru`, templateId: templates.hidden }))
    expect(res.success).toBe(false)
  })
})

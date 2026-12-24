/** Filter Selfie di undangan digital: desainnya sudah terpilih, hanya pemilik & pengelolanya yang mengatur, tulisannya mengikuti undangan. */
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

const state = vi.hoisted(() => ({ user: null as null | Record<string, unknown> }))
vi.mock('next-auth', async (original) => ({ ...(await original<object>()), getServerSession: async () => (state.user ? { user: state.user } : null) }))
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))
vi.mock('next/navigation', () => ({ redirect: (to: string) => { throw new Error(`REDIRECT ${to}`) } }))

import { prisma as db } from '@/lib/prisma'
import { updateSelfieFilterAction } from '@/app/dashboard/weddings/_actions/wedding.actions'
import { invitationFrameText } from '@/lib/invitation-frame'

const RUN = `selfie${Date.now().toString(36)}`
let owner: Record<string, unknown>, stranger: Record<string, unknown>
let weddingId = '', resellerId = '', categoryId = ''

const saved = async () => (await db.wedding.findUniqueOrThrow({ where: { id: weddingId } })).selfieFilter

beforeAll(async () => {
  const boss = await db.user.create({ data: { name: `Bos ${RUN}`, email: `bos@${RUN}.test`, role: 'RESELLER' } })
  const shop = await db.reseller.create({ data: { businessName: RUN, slug: RUN, ownerId: boss.id } })
  resellerId = shop.id
  const [a, b] = await Promise.all(['a', 'b'].map((n) => db.user.create({ data: { name: `${n} ${RUN}`, email: `${n}@${RUN}.test`, role: 'MEMBER', tenantId: shop.id } })))
  categoryId = (await db.templateCategory.create({ data: { name: RUN, slug: RUN } })).id
  const template = await db.template.create({ data: { name: RUN, categoryId, price: 0, themeConfig: {} } })
  weddingId = (await db.wedding.create({ data: { resellerId, customerId: a.id, templateId: template.id, slug: RUN, groomName: 'Raka', brideName: 'Ayu', status: 'PUBLISHED', publishedAt: new Date(), paidAt: new Date() } })).id
  const session = (u: typeof a) => ({ id: u.id, name: u.name, email: u.email, role: 'MEMBER', resellerId, resellerSlug: RUN })
  owner = session(a)
  stranger = session(b)
})
beforeEach(() => { state.user = owner })
afterAll(async () => {
  await db.activityLog.deleteMany({ where: { actorName: { contains: RUN } } })
  await db.$executeRaw`delete from "Wedding" where "resellerId" = ${resellerId}`
  await db.$executeRaw`delete from "User" where "tenantId" = ${resellerId}`
  await db.$executeRaw`delete from "Reseller" where id = ${resellerId}`
  await db.$executeRaw`delete from "Template" where "categoryId" = ${categoryId}`
  await db.$executeRaw`delete from "TemplateCategory" where id = ${categoryId}`
  await db.$executeRaw`delete from "User" where email like ${`%@${RUN}.test`}`
})

describe('pengaturan', () => {
  it('undangan baru sudah punya desain bawaan, dan pemilik bisa menggantinya walau sudah terbit', async () => {
    expect(await saved()).toBe('gapura-emas')
    expect(await updateSelfieFilterAction(weddingId, 'sakura')).toEqual({ success: true })
    expect(await saved()).toBe('sakura')
    expect(await db.activityLog.count({ where: { action: 'wedding.filter', actorName: owner.name as string } })).toBe(1)
  })

  it('bisa dimatikan', async () => {
    expect(await updateSelfieFilterAction(weddingId, null)).toEqual({ success: true })
    expect(await saved()).toBeNull()
  })

  it('desain yang tidak ada dan undangan orang lain ditolak', async () => {
    await updateSelfieFilterAction(weddingId, 'kawung')
    expect((await updateSelfieFilterAction(weddingId, 'tidak-ada')).success).toBe(false)
    state.user = stranger
    expect((await updateSelfieFilterAction(weddingId, null)).success).toBe(false)
    state.user = null
    await expect(updateSelfieFilterAction(weddingId, null)).rejects.toThrow()
    expect(await saved()).toBe('kawung')
  })
})

describe('tulisan di bingkai', () => {
  const base = { groomName: 'Raka Pratama', brideName: 'Ayu Lestari', timezone: 'Asia/Jakarta', template: { name: 'Premium 01' }, events: [] as { startTime: string }[] }

  it('tanggal mengikuti zona waktu undangan', () => {
    // 13 Februari 18.00 UTC sudah 14 Februari di Jakarta
    expect(invitationFrameText({ ...base, events: [{ startTime: '2027-02-13T18:00:00.000Z' }] })).toEqual({ names: 'Raka & Ayu', date: '14 Februari 2027', heading: undefined, solo: false })
    expect(invitationFrameText(base).date).toBe('')
  })

  it.each([
    ['Khitanan 01', 'Dio Achmad', 'WALIMATUL KHITAN', 'Dio Achmad'],
    ['Birthday 01', 'Levi Ana', 'HAPPY BIRTHDAY', 'Levi Ana'],
    ['Reuni 01', 'Reuni Akbar 2010', '', 'Reuni Akbar 2010'],
  ])('%s tidak memakai judul pernikahan', (template, name, heading, names) => {
    expect(invitationFrameText({ ...base, groomName: name, brideName: '', template: { name: template } })).toMatchObject({ names, heading, solo: true })
  })
})

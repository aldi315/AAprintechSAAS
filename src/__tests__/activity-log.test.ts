/** Log aktivitas: pelaku & keterangan tercatat, pekerjaan berulang digabung, gangguan log tidak menggagalkan pekerjaan. */
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

const state = vi.hoisted(() => ({ user: null as null | Record<string, unknown> }))
vi.mock('next-auth', async (original) => ({ ...(await original<object>()), getServerSession: async () => (state.user ? { user: state.user } : null) }))
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))
vi.mock('next/navigation', () => ({ redirect: (to: string) => { throw new Error(`REDIRECT ${to}`) } }))

import { prisma as db } from '@/lib/prisma'
import { getActivityLogs } from '@/application/queries/activity.queries'
import { deleteWeddings, updateWeddingStatus } from '@/application/actions/wedding.actions'
import { deleteUser, setUserDisabled } from '@/application/actions/user.actions'
import { createGuestsAction, deleteGuestAction, markGuestSentAction } from '@/app/dashboard/guests/_actions/guest.actions'
import { updateWeddingAction } from '@/app/dashboard/weddings/_actions/wedding.actions'
import { authOptions } from '@/infrastructure/auth/authOptions'
import { logActivity } from '@/lib/activity'
import { recordActivity } from '@/lib/activity-record'

const RUN = `log${Date.now().toString(36)}`
let member: Record<string, unknown>, admin: Record<string, unknown>
let weddingId = '', categoryId = '', templateId = '', resellerId = ''

const logs = () => db.activityLog.findMany({ where: { OR: [{ actorName: { contains: RUN } }, { actorEmail: { contains: RUN } }] }, orderBy: { createdAt: 'asc' } })
const list = (o: Partial<Parameters<typeof getActivityLogs>[0]> = {}) => getActivityLogs({ role: 'semua', search: '', userId: '', page: 1, ...o })

beforeAll(async () => {
  const boss = await db.user.create({ data: { name: `Admin ${RUN}`, email: `admin@${RUN}.test`, role: 'SUPER_ADMIN' } })
  const shop = await db.reseller.create({ data: { businessName: `Toko ${RUN}`, slug: RUN, ownerId: boss.id } })
  const buyer = await db.user.create({ data: { name: `Budi ${RUN}`, email: `budi@${RUN}.test`, role: 'MEMBER', tenantId: shop.id } })
  categoryId = (await db.templateCategory.create({ data: { name: RUN, slug: RUN } })).id
  templateId = (await db.template.create({ data: { name: RUN, categoryId, price: 0, themeConfig: {} } })).id
  weddingId = (await db.wedding.create({ data: { resellerId: shop.id, customerId: buyer.id, templateId, slug: RUN, groomName: 'Raka', brideName: 'Ayu' } })).id
  resellerId = shop.id
  admin = { id: boss.id, name: boss.name, email: boss.email, role: 'SUPER_ADMIN', resellerId, resellerSlug: RUN }
  member = { id: buyer.id, name: buyer.name, email: buyer.email, role: 'MEMBER', resellerId, resellerSlug: RUN }
})
beforeEach(async () => {
  state.user = member
  await db.activityLog.deleteMany({ where: { OR: [{ actorName: { contains: RUN } }, { actorEmail: { contains: RUN } }] } })
})
afterAll(async () => {
  await db.activityLog.deleteMany({ where: { actorName: { contains: RUN } } })
  await db.$executeRaw`delete from "Wedding" where "resellerId" = ${resellerId}`
  await db.$executeRaw`delete from "User" where "email" like ${`budi@${RUN}%`}`
  await db.$executeRaw`delete from "Reseller" where id = ${resellerId}`
  await db.$executeRaw`delete from "User" where "email" like ${`%@${RUN}.test`}`
  await db.template.deleteMany({ where: { id: templateId } })
  await db.templateCategory.deleteMany({ where: { id: categoryId } })
})

describe('pencatatan', () => {
  it('masuk dan keluar tercatat lewat NextAuth', async () => {
    await authOptions.events!.signIn!({ user: member as never, account: { provider: 'google' } as never })
    await authOptions.events!.signOut!({ token: member as never, session: {} as never })
    expect((await logs()).map((l) => [l.action, l.detail, l.userId, l.actorRole, l.resellerId])).toEqual([
      ['auth.login', 'Lewat Google', member.id, 'MEMBER', resellerId],
      ['auth.logout', '', member.id, 'MEMBER', resellerId],
    ])
  })

  it('tamu: jumlah, nama undangan, dan nama tamu; kirim berkali-kali jadi satu baris', async () => {
    expect((await createGuestsAction(weddingId, 'Pak Anton\nBu Rina')).success).toBe(true)
    // Semua nama sudah ada: tidak ada yang berubah, tidak dicatat
    await createGuestsAction(weddingId, 'Pak Anton')
    const guests = await db.invitationGuest.findMany({ where: { weddingId }, orderBy: { guestName: 'asc' } })
    for (const g of guests) await markGuestSentAction(g.id, true)
    await markGuestSentAction(guests[0].id, false)
    await deleteGuestAction(guests[1].id)
    expect((await logs()).map((l) => [l.action, l.detail])).toEqual([
      ['guest.added', 'Raka & Ayu · 2 tamu'],
      ['guest.sent', 'Raka & Ayu'],
      ['guest.deleted', 'Raka & Ayu · Pak Anton'],
    ])
  })

  it('aksi yang ditolak tidak dicatat', async () => {
    const form = new FormData()
    form.set('groomName', 'X')
    expect((await updateWeddingAction('bukan-milik-saya', form)).success).toBe(false)
    expect((await markGuestSentAction('tidak-ada', true)).success).toBe(false)
    expect(await logs()).toHaveLength(0)
  })

  it('admin: terbitkan, nonaktifkan pengguna, hapus; nama tetap terbaca setelah terhapus', async () => {
    state.user = admin
    const extra = await db.wedding.create({ data: { resellerId, templateId, slug: `${RUN}-2`, groomName: 'Dodi', brideName: '' } })
    const other = await db.user.create({ data: { name: `Citra ${RUN}`, email: `citra@${RUN}.test`, role: 'MEMBER', tenantId: resellerId } })
    await updateWeddingStatus(extra.id, 'PUBLISHED')
    await deleteWeddings([extra.id])
    await setUserDisabled(other.id, true)
    expect((await deleteUser(other.id)).success).toBe(true)
    expect((await logs()).map((l) => [l.action, l.detail])).toEqual([
      ['wedding.published', 'Dodi'],
      ['wedding.deleted', 'Dodi'],
      ['user.disabled', `Citra ${RUN} (citra@${RUN}.test)`],
      ['user.deleted', `Citra ${RUN} (citra@${RUN}.test)`],
    ])
  })

  it('gagal mencatat tidak melempar error, dan tanpa login tidak dicatat', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    await expect(recordActivity({ name: RUN, resellerId: 'toko-tidak-ada' }, 'auth.login')).resolves.toBeUndefined()
    state.user = null
    await logActivity('auth.password-changed')
    expect(await logs()).toHaveLength(0)
  })
})

describe('halaman', () => {
  it('saring menurut peran, pengguna, dan pencarian teks yang terlihat', async () => {
    await logActivity('payment.proof', 'Raka & Ayu')
    state.user = admin
    await logActivity('settings.updated', 'Rekening bank')
    await recordActivity({ name: `Tamu ${RUN}` }, 'order.submitted', 'Raka & Ayu')
    const mine = async (o: Parameters<typeof list>[0]) => (await list(o)).items.filter((l) => l.actorName.includes(RUN)).map((l) => l.action)
    expect(await mine({})).toEqual(['order.submitted', 'settings.updated', 'payment.proof'])
    expect(await mine({ role: 'pelanggan' })).toEqual(['payment.proof'])
    expect(await mine({ role: 'admin' })).toEqual(['settings.updated'])
    expect(await mine({ search: 'bukti bayar' })).toEqual(['payment.proof'])
    expect(await mine({ search: `toko ${RUN}` })).toEqual(['settings.updated', 'payment.proof'])
    expect(await mine({ search: `BUDI@${RUN}` })).toEqual(['payment.proof'])
    expect(await list({ userId: String(member.id) })).toMatchObject({ total: 1, userName: `Budi ${RUN}` })
    expect(await list({ search: `${RUN} tidak ada` })).toMatchObject({ total: 0 })
  })
})

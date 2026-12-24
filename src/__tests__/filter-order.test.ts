/** Filter pesanan: hanya Super Admin, alamat tidak bentrok, dan tetap sama walau namanya diperbaiki. */
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

const state = vi.hoisted(() => ({ user: null as null | Record<string, unknown> }))
vi.mock('next-auth', async (original) => ({ ...(await original<object>()), getServerSession: async () => (state.user ? { user: state.user } : null) }))
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))
vi.mock('next/navigation', () => ({ redirect: (to: string) => { throw new Error(`REDIRECT ${to}`) } }))

import { prisma as db } from '@/lib/prisma'
import { deleteFilterOrder, saveFilterOrder } from '@/application/actions/filter-order.actions'
import { getActiveFilterOrder, getFilterOrders } from '@/application/queries/filter-order.queries'

const RUN = `f${Date.now().toString(36)}`
const input = { names: `${RUN} & Ayu`, eventDate: '2027-02-14', design: 'sakura', active: true }
const mine = async () => (await getFilterOrders()).filter((o) => o.slug.startsWith(RUN)).sort((a, b) => a.slug.localeCompare(b.slug))
let admin: Record<string, unknown>, member: Record<string, unknown>

beforeAll(async () => {
  const boss = await db.user.create({ data: { name: `Admin ${RUN}`, email: `admin@${RUN}.test`, role: 'SUPER_ADMIN' } })
  const buyer = await db.user.create({ data: { name: `Budi ${RUN}`, email: `budi@${RUN}.test`, role: 'MEMBER' } })
  admin = { id: boss.id, name: boss.name, email: boss.email, role: 'SUPER_ADMIN' }
  member = { id: buyer.id, name: buyer.name, email: buyer.email, role: 'MEMBER' }
})
beforeEach(async () => {
  state.user = admin
  await db.filterOrder.deleteMany({ where: { slug: { startsWith: RUN } } })
})
afterAll(async () => {
  await db.filterOrder.deleteMany({ where: { slug: { startsWith: RUN } } })
  await db.activityLog.deleteMany({ where: { actorName: { contains: RUN } } })
  await db.$executeRaw`delete from "User" where "email" like ${`%@${RUN}.test`}`
})

describe('filter pesanan', () => {
  it('nama yang sama mendapat alamat berbeda, dan tanggalnya tidak bergeser', async () => {
    await saveFilterOrder(input)
    await saveFilterOrder(input)
    expect((await mine()).map((o) => o.slug)).toEqual([`${RUN}-ayu`, `${RUN}-ayu-2`])
    expect((await getActiveFilterOrder(`${RUN}-ayu`))?.eventDate).toBe('2027-02-14')
  })

  it('memperbaiki nama dan desain tidak mengubah alamat, jadi QR tercetak tetap berlaku', async () => {
    await saveFilterOrder(input)
    const [order] = await mine()
    expect(await saveFilterOrder({ ...input, names: 'Raka & Ayunda', design: 'kawung' }, order.id)).toEqual({ success: true })
    expect(await getActiveFilterOrder(order.slug)).toMatchObject({ names: 'Raka & Ayunda', design: 'kawung' })
  })

  it('filter nonaktif atau dihapus tidak bisa dibuka tamu', async () => {
    await saveFilterOrder({ ...input, active: false })
    const [order] = await mine()
    expect(await getActiveFilterOrder(order.slug)).toBeNull()
    expect(await deleteFilterOrder(order.id)).toEqual({ success: true })
    expect((await deleteFilterOrder(order.id)).success).toBe(false)
    expect((await saveFilterOrder(input, order.id)).success).toBe(false)
  })

  it('isian yang salah ditolak', async () => {
    for (const bad of [{ names: ' ' }, { names: 'x'.repeat(41) }, { eventDate: '' }, { eventDate: '2027-02-31' }, { design: 'tidak-ada' }]) {
      expect((await saveFilterOrder({ ...input, ...bad })).success).toBe(false)
    }
    expect(await mine()).toEqual([])
  })

  it('selain Super Admin tidak bisa membuat, mengubah, atau menghapus', async () => {
    await saveFilterOrder(input)
    const [order] = await mine()
    for (const user of [member, null]) {
      state.user = user
      await expect(saveFilterOrder(input)).rejects.toThrow()
      await expect(saveFilterOrder({ ...input, names: 'Diganti' }, order.id)).rejects.toThrow()
      await expect(deleteFilterOrder(order.id)).rejects.toThrow()
    }
    expect((await mine()).map((o) => o.names)).toEqual([input.names])
  })
})

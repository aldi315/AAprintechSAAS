/**
 * INTEGRATION TEST — buku tamu: tautan resepsionis, scan QR, dan QR di undangan.
 */
import jsQR from 'jsqr'
import { encode } from 'uqr'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanupTestData, createTestReseller, createTestWedding, getTestPrisma } from './helpers/test-db'

const state = vi.hoisted(() => ({ ctx: {} as Record<string, unknown> }))
vi.mock('next/cache', () => ({ revalidatePath: () => {} }))
vi.mock('next/headers', () => ({ headers: async () => new Headers({ 'x-forwarded-for': '7.7.7.7' }) }))
vi.mock('@/lib/reseller-guard', () => ({
  requireReseller: async () => state.ctx,
  weddingScope: (ctx: { resellerId: string }) => ({ resellerId: ctx.resellerId }),
}))

import { addWalkInAction, checkInAction, searchCheckInAction, updateCheckInAction } from '@/app/buku-tamu/[token]/_actions/check-in.actions'
import { disableCheckInLinkAction, renewCheckInLinkAction } from '@/app/dashboard/checkin/_actions/link.actions'
import { createGuestsAction, deleteGuestAction } from '@/app/dashboard/guests/_actions/guest.actions'
import { submitRsvpAction } from '@/app/invitation/[slug]/_actions/submit-rsvp.action'
import { getCheckInToken, getCheckInWedding, guestForQr, listCheckInGuests } from '@/application/queries/check-in.queries'
import { codeFromQr } from '@/lib/check-in'

const SLUG = `checkin-${Date.now()}`
const db = getTestPrisma()
let resellerId: string
let categoryId: string
let templateId: string
let weddingId: string
let otherId: string
let token: string
let n = 0

const guest = (guestName: string, wedding = weddingId) => db.invitationGuest.findFirstOrThrow({ where: { weddingId: wedding, guestName } })
const newWedding = async () => {
  const { id } = await createTestWedding(resellerId, templateId, `${SLUG}-${++n}`)
  await db.wedding.update({ where: { id }, data: { status: 'PUBLISHED', features: { create: { feature: 'qr', price: 0, paidAt: new Date() } } } })
  return id
}

beforeAll(async () => {
  categoryId = (await db.templateCategory.create({ data: { name: SLUG, slug: SLUG } })).id
  templateId = (await db.template.create({ data: { name: SLUG, themeConfig: {}, price: 1, resellerPrice: 1, categoryId } })).id
  const reseller = await createTestReseller(SLUG)
  resellerId = reseller.resellerId
  state.ctx = reseller.ctx as unknown as Record<string, unknown>
})
beforeEach(async () => {
  ;[weddingId, otherId] = [await newWedding(), await newWedding()]
  await createGuestsAction(weddingId, 'Budi\nIbu Ratna\nDilla')
  await createGuestsAction(otherId, 'Orang Lain')
  await renewCheckInLinkAction(weddingId)
  token = (await getCheckInToken(weddingId))!
})
afterAll(async () => {
  await db.wedding.deleteMany({ where: { resellerId } })
  await db.template.delete({ where: { id: templateId } })
  await db.templateCategory.delete({ where: { id: categoryId } })
  await cleanupTestData([SLUG])
})

describe('scan di resepsionis', () => {
  it('scan pertama tercatat dengan jumlah dari RSVP, scan kedua hanya diingatkan', async () => {
    const { guestCode } = await guest('Budi')
    await submitRsvpAction({ weddingId, guestName: 'Budi', guestCode, attendance: 'ATTENDING', totalGuest: 3 })
    const first = await checkInAction(token, { guestCode })
    expect(first).toMatchObject({ status: 'arrived', guest: { name: 'Budi', people: 3 }, totals: { guests: 3, arrived: 1, people: 3 } })
    const second = await checkInAction(token, { guestCode })
    expect(second).toMatchObject({ status: 'already', totals: { arrived: 1 } })
    expect('guest' in second && 'guest' in first && second.guest.arrivedAt === first.guest.arrivedAt).toBe(true)
  })

  it('dua petugas memindai bersamaan: hanya satu yang tercatat', async () => {
    const { guestCode } = await guest('Dilla')
    const results = await Promise.all([1, 2, 3, 4].map(() => checkInAction(token, { guestCode })))
    expect(results.map((r) => r.status).sort()).toEqual(['already', 'already', 'already', 'arrived'])
  })

  it('QR acara lain, QR asing, dan tamu acara lain ditolak', async () => {
    const other = await guest('Orang Lain', otherId)
    for (const by of [{ guestCode: other.guestCode }, { id: other.id }, { guestCode: 'https://contoh.id' }, { guestCode: '' }, {}, { guestCode: { not: '' } }] as never[]) {
      expect(await checkInAction(token, by)).toEqual({ status: 'unknown' })
    }
    expect(await updateCheckInAction(token, other.id, 5)).toEqual({ status: 'unknown' })
    expect(await db.checkIn.count({ where: { guestId: other.id } })).toBe(0)
  })

  it('jumlah orang bisa diubah, kedatangan bisa dibatalkan', async () => {
    const { id } = await guest('Ibu Ratna')
    await checkInAction(token, { id })
    expect(await updateCheckInAction(token, id, 4)).toMatchObject({ status: 'arrived', guest: { people: 4 }, totals: { people: 4 } })
    for (const bad of [0, -1, 21, 1.5]) expect(await updateCheckInAction(token, id, bad)).toEqual({ status: 'invalid' })
    expect(await updateCheckInAction(token, id, null)).toMatchObject({ status: 'cancelled', totals: { arrived: 0, people: 0 } })
    expect(await checkInAction(token, { id })).toMatchObject({ status: 'arrived' })
  })

  it('cari nama, catat tamu di luar daftar, dan saring yang sudah datang', async () => {
    expect((await searchCheckInAction(token, 'ratna'))?.map((g) => g.name)).toEqual(['Ibu Ratna'])
    expect(await searchCheckInAction(token, 'Orang Lain')).toEqual([])
    expect(await addWalkInAction(token, '  ')).toEqual({ status: 'invalid' })
    expect(await addWalkInAction(token, 'Tetangga')).toMatchObject({ status: 'arrived', totals: { guests: 4, arrived: 1 } })
    const names = async (arrived?: boolean) => (await listCheckInGuests(weddingId, { arrived })).items.map((g) => g.name)
    expect(await names(true)).toEqual(['Tetangga'])
    expect(await names(false)).toEqual(['Budi', 'Dilla', 'Ibu Ratna'])
    expect(await names()).toHaveLength(4)
  })

  it('tautan mati bila diganti, dimatikan, belum terbit, atau undangannya dihapus', async () => {
    const { id } = await guest('Budi')
    const closed = async (t: string) => {
      expect(await checkInAction(t, { id })).toEqual({ status: 'closed' })
      expect(await addWalkInAction(t, 'Baru')).toEqual({ status: 'closed' })
      expect(await updateCheckInAction(t, id, 2)).toEqual({ status: 'closed' })
      expect(await searchCheckInAction(t, 'Budi')).toBeNull()
    }
    await closed('')
    await renewCheckInLinkAction(weddingId)
    await closed(token)
    const fresh = (await getCheckInToken(weddingId))!
    for (const data of [{ status: 'DRAFT' as const }, { deletedAt: new Date() }]) {
      await db.wedding.update({ where: { id: weddingId }, data })
      await closed(fresh)
      await db.wedding.update({ where: { id: weddingId }, data: { status: 'PUBLISHED', deletedAt: null } })
    }
    expect(await getCheckInWedding(fresh)).not.toBeNull()
    await disableCheckInLinkAction(weddingId)
    await closed(fresh)
  })

  it('hanya pemilik undangan yang bisa membuat atau mematikan tautan', async () => {
    const mine = state.ctx
    state.ctx = { ...mine, resellerId: 'toko-lain' }
    try {
      expect((await renewCheckInLinkAction(weddingId)).success).toBe(false)
      expect((await disableCheckInLinkAction(weddingId)).success).toBe(false)
    } finally { state.ctx = mine }
    expect(await getCheckInToken(weddingId)).toBe(token)
  })

  it('tamu yang sudah datang tetap bisa dihapus dari daftar', async () => {
    const { id } = await guest('Budi')
    await checkInAction(token, { id })
    expect(await deleteGuestAction(id)).toEqual({ success: true })
    expect(await db.checkIn.count({ where: { guestId: id } })).toBe(0)
  })
})

describe('QR di undangan', () => {
  it('muncul hanya untuk tamu di daftar, dan hanya bila buku tamu aktif', async () => {
    const { guestCode } = await guest('Budi')
    expect(await guestForQr(weddingId, guestCode)).toEqual({ name: 'Budi', code: guestCode })
    for (const code of [undefined, '', 'KARANGAN', [guestCode] as never, (await guest('Orang Lain', otherId)).guestCode]) {
      expect(await guestForQr(weddingId, code)).toBeNull()
    }
    await disableCheckInLinkAction(weddingId)
    expect(await guestForQr(weddingId, guestCode)).toBeNull()
  })

  it('kode karangan di alamat tidak menjadi QR yang sah lewat RSVP', async () => {
    expect(await submitRsvpAction({ weddingId, guestName: 'Penyusup', guestCode: 'KARANGAN', attendance: 'ATTENDING', totalGuest: 1 })).toEqual({ success: true })
    expect(await guestForQr(weddingId, 'KARANGAN')).toBeNull()
    expect(await checkInAction(token, { guestCode: 'KARANGAN' })).toEqual({ status: 'unknown' })
  })

  it('QR yang digambar terbaca kembali oleh pemindai', () => {
    const { data, size } = encode('901BD133F3', { ecc: 'M', border: 4 })
    const cell = 6
    const side = size * cell
    const pixels = new Uint8ClampedArray(side * side * 4)
    for (let i = 0; i < side * side; i++) {
      const on = data[Math.floor(Math.floor(i / side) / cell)][Math.floor((i % side) / cell)]
      pixels.set([on ? 0 : 255, on ? 0 : 255, on ? 0 : 255, 255], i * 4)
    }
    expect(codeFromQr(jsQR(pixels, side, side)!.data)).toBe('901BD133F3')
    expect(codeFromQr('https://saas.aaprintech.com/invitation/a?to=Budi%20%26%20Ani&code=901BD133F3')).toBe('901BD133F3')
    expect(codeFromQr('?code=%E0%A4%A')).toBe('')
  })
})

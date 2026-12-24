/** INTEGRATION TEST — tombol Pesan di toko reseller dan isi pesan WhatsApp-nya. */
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { cleanupTestData, createTestReseller, getTestPrisma } from './helpers/test-db'
import { getStore } from '@/app/[store]/get-store'
import { OrderSchema, orderSections, orderText } from '@/lib/order-form'

/** Selalu tahun depan: tanggal acara tidak boleh lewat atau lebih dari 2 tahun lagi */
const DATE = `${new Date().getUTCFullYear() + 1}-05-04`

const RUN = `toko-pesan-${Date.now()}`
const db = getTestPrisma()
let slug: string
let id: string

beforeAll(async () => {
  id = (await createTestReseller(RUN)).resellerId
  slug = (await db.reseller.findUniqueOrThrow({ where: { id } })).slug
})
afterAll(() => cleanupTestData([RUN]))

describe('pesan dari toko reseller', () => {
  // getStore memakai cache() React, yang di luar render tidak menyimpan apa pun
  it('form baru terbuka setelah reseller mengisi nomor WhatsApp yang valid', async () => {
    expect(await getStore(slug)).toMatchObject({ whatsapp: '', orderPath: '' })
    await db.reseller.update({ where: { id }, data: { settings: { payment: { whatsapp: 'javascript:1', accounts: [] } } } })
    expect((await getStore(slug))?.orderPath).toBe('')
    await db.reseller.update({ where: { id }, data: { settings: { payment: { whatsapp: '6281234567890', accounts: [] } } } })
    expect(await getStore(slug)).toMatchObject({ whatsapp: '6281234567890', orderPath: `/${slug}/form` })
  })

  it('pesan memuat isian lengkap dan melewati kolom kosong', () => {
    const data = OrderSchema.parse({
      customerName: 'Budi', whatsapp: '081298765432', kind: 'wedding', templateId: 'x', timezone: 'Asia/Jakarta',
      people: [{ fullName: 'Raka Putra' }, { fullName: 'Ayu Lestari', instagram: '@ayu' }],
      events: [{ name: 'Akad Nikah', date: DATE, startTime: '08:00', location: 'Masjid & Aula #2' }],
    })
    const text = orderText(orderSections(data, 'Floral Garden'))
    for (const part of ['Template: Floral Garden', 'Nama lengkap: Raka Putra', 'Instagram: @ayu', 'Jam: 08:00 - selesai WIB', 'Lokasi: Masjid & Aula #2']) expect(text).toContain(part)
    expect(text).not.toMatch(/Rekening|Alamat kado|Catatan|Orang tua/)
    // Tanda & dan # tidak boleh memotong pesan di tautan wa.me
    expect(new URL(`https://wa.me/62?text=${encodeURIComponent(text)}`).searchParams.get('text')).toBe(text)
  })
})

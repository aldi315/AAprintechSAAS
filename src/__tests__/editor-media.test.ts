/**
 * INTEGRATION TEST — pilihan foto & lagu di editor: file sendiri tidak bocor ke orang lain,
 * lagu dari admin terlihat oleh semua.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { cleanupTestData, createTestReseller, getTestPrisma } from './helpers/test-db'

const state = vi.hoisted(() => ({ ctx: {} as any, files: [] as { name: string; url: string; size: number; modified: Date }[] }))
vi.mock('@/lib/reseller-guard', () => ({
  requireReseller: async () => state.ctx,
  weddingScope: (c: any) => (c.role === 'MEMBER' ? { resellerId: c.resellerId, customerId: c.userId } : { resellerId: c.resellerId }),
}))
vi.mock('@/infrastructure/storage/files', () => ({ listFiles: async () => state.files }))

import { listOwnMediaAction, listProvidedSongsAction } from '@/app/dashboard/media/_actions/picker.actions'
import { authRepository } from '@/infrastructure/repositories/auth.repository'
import { isAdminSongFile, mediaFilename, mediaTitle } from '@/lib/media-name'

const db = getTestPrisma() as any
const PLATFORM = `media-p-${Date.now()}`
const STORE = `media-s-${Date.now()}`
const ids = { platform: '', store: '', a: '', b: '' }
const url = (name: string) => `https://files.test/${STORE}/${name}`
const add = (name: string, resellerId: string, customerId: string | null, fileType: string) =>
  db.media.create({ data: { resellerId, customerId, provider: 'local', fileUrl: url(name), fileType, size: 1 } })

beforeAll(async () => {
  ids.platform = (await createTestReseller(PLATFORM)).resellerId
  ids.store = (await createTestReseller(STORE)).resellerId
  for (const k of ['a', 'b'] as const) {
    ids[k] = (await db.user.create({ data: { name: k, email: `${STORE}_${k}@media.test`, password: 'x', role: 'MEMBER' } })).id
  }
  vi.spyOn(authRepository, 'findPlatformTenantId').mockResolvedValue(ids.platform)
  await add('foto-a.jpg', ids.store, ids.a, 'image/jpeg')
  await add('foto-b.jpg', ids.store, ids.b, 'image/jpeg')
  await add('lagu-a.mp3', ids.store, ids.a, 'audio/mpeg')
  await add('lagu-admin.mp3', ids.platform, null, 'audio/mpeg')
})
afterAll(async () => {
  await db.media.deleteMany({ where: { resellerId: { in: [ids.platform, ids.store] } } })
  await db.user.deleteMany({ where: { id: { in: [ids.a, ids.b] } } })
  await cleanupTestData([PLATFORM, STORE])
})

const as = (role: string, userId: string) => { state.ctx = { role, userId, resellerId: ids.store } }
const names = (list: { url: string }[]) => list.map((m) => m.url.split('/').pop()).sort()

describe('pilihan media di editor', () => {
  it('pelanggan hanya melihat file miliknya, reseller melihat semua file tokonya', async () => {
    as('MEMBER', ids.a)
    expect(names((await listOwnMediaAction('image')).items)).toEqual(['foto-a.jpg'])
    expect(names((await listOwnMediaAction('audio')).items)).toEqual(['lagu-a.mp3'])
    as('RESELLER', 'pemilik')
    expect(names((await listOwnMediaAction('image')).items)).toEqual(['foto-a.jpg', 'foto-b.jpg'])
  })

  it('lagu admin terlihat pelanggan; lagu & foto pelanggan lain tidak', async () => {
    const file = (name: string) => ({ name, url: url(name), size: 1, modified: new Date() })
    state.files = [file('music-1716177324000-5__akad-syahdu__admin.mp3'), file('music-1716177324000-6.mp3'), file('toko-a__rahasia__x.mp3'), file('foto.jpg')]
    as('MEMBER', ids.b)
    const got = names(await listProvidedSongsAction())
    expect(got).toEqual(expect.arrayContaining(['lagu-admin.mp3', 'music-1716177324000-5__akad-syahdu__admin.mp3', 'music-1716177324000-6.mp3']))
    expect(got).not.toContain('lagu-a.mp3')
    expect(got).not.toContain('toko-a__rahasia__x.mp3')
    expect(got).not.toContain('foto.jpg')
  })

  it('nama file: judul asli terbaca, dan toko tidak bisa meniru nama lagu admin', () => {
    expect(mediaTitle(`https://x.test/${mediaFilename('toko-andi', 'Perfect - Akustik (1).MP3', 'uuid-1', 'mp3')}`)).toBe('Perfect Akustik 1')
    expect(mediaTitle('https://x.test/a/Classical%20True%20Love%203.mp3')).toBe('Classical True Love 3')
    expect(isAdminSongFile(mediaFilename('music-1716177324000-5', 'lagu', 'admin', 'mp3'))).toBe(true)
    expect(isAdminSongFile(mediaFilename('music-1716177324000-5', 'lagu', 'uuid-1', 'mp3'))).toBe(false)
  })
})

import { beforeEach, describe, expect, it, vi } from 'vitest'
import { clock, isMp4, MAX_VIDEO_SIZE, VideoDesignSchema, videoPrice } from '@/lib/video-design'

const session = vi.hoisted(() => ({ role: 'SUPER_ADMIN' as string | null }))
const saved = vi.hoisted(() => ({ files: [] as { name: string; body: Buffer; type?: string }[] }))
vi.mock('@/lib/session', () => ({ getSession: async () => (session.role ? { user: { role: session.role } } : null) }))
vi.mock('@/infrastructure/storage/files', () => ({
  saveFile: async (name: string, body: Buffer, type?: string) => { saved.files.push({ name, body, type }); return `/uploads/${name}` },
}))
import { POST } from '@/app/api/admin/video/route'

const mp4 = (brand = 'isom', extra = 5000) => Buffer.concat([Buffer.from([0, 0, 0, 24]), Buffer.from(`ftyp${brand}`), Buffer.alloc(extra, 7)])
/** `size`: panjang yang dinyatakan browser; `cut`: isi dikirim sepotong-sepotong sebesar ini */
const send = (body: Buffer, { size = body.length, cut = 1000 } = {}) => {
  const stream = new ReadableStream<Uint8Array>({
    start(c) { for (let i = 0; i < body.length; i += cut) c.enqueue(new Uint8Array(body.subarray(i, i + cut))); c.close() },
  })
  return POST(new Request('http://contoh.test/api/admin/video', { method: 'POST', headers: { 'content-length': String(size) }, body: stream, duplex: 'half' } as RequestInit))
}

beforeEach(() => { session.role = 'SUPER_ADMIN'; saved.files = [] })

describe('unggah video', () => {
  it('menyimpan isi yang sama persis walau tiba sepotong-sepotong', async () => {
    for (const cut of [5, 1000, 99999]) {
      const res = await send(mp4(), { cut })
      expect(await res.json()).toMatchObject({ success: true, url: expect.stringMatching(/^\/uploads\/video-\d+-\d+\.mp4$/) })
    }
    expect(saved.files).toHaveLength(3)
    for (const f of saved.files) { expect(f.body.equals(mp4())).toBe(true); expect(f.type).toBe('video/mp4') }
  })
  it('hanya untuk admin', async () => {
    for (const role of [null, 'RESELLER', 'MEMBER']) { session.role = role; expect((await send(mp4())).status).toBe(401) }
    expect(saved.files).toHaveLength(0)
  })
  it('menolak file lain, file terlalu besar, dan ukuran yang tidak cocok', async () => {
    expect((await send(Buffer.from('<html>bukan video sama sekali</html>'))).status).toBe(415)
    expect((await send(mp4('qt  '))).status).toBe(415)
    expect((await send(mp4('heic'))).status).toBe(415)
    expect((await send(mp4('isom', 0).subarray(0, 8))).status).toBe(415)
    expect((await send(mp4(), { size: MAX_VIDEO_SIZE + 1 })).status).toBe(413)
    expect((await send(mp4(), { size: 100 })).status).toBe(400)
    expect((await send(mp4(), { size: 90_000 })).status).toBe(400)
    expect(saved.files).toHaveLength(0)
  })
})

describe('data undangan video', () => {
  const valid = { name: 'Video Jawa 01', category: 'Pernikahan', description: '', price: 150000, videoUrl: '/uploads/a.mp4', coverImage: '/uploads/a.jpg', width: 1080, height: 1920, duration: 84, active: true }
  it('menolak alamat berbahaya, harga minus, dan kategori kosong', () => {
    expect(VideoDesignSchema.safeParse(valid).success).toBe(true)
    for (const bad of [{ videoUrl: 'javascript:alert(1)' }, { coverImage: 'data:text/html,x' }, { price: -1 }, { price: 1.5 }, { category: ' ' }, { duration: 0 }]) {
      expect(VideoDesignSchema.safeParse({ ...valid, ...bad }).success).toBe(false)
    }
  })
  it('durasi, harga, dan pengenal MP4', () => {
    expect([clock(5), clock(84), clock(600)]).toEqual(['0:05', '1:24', '10:00'])
    expect([videoPrice(0), videoPrice(150000)]).toEqual(['Tanya harga', 'Rp 150.000'])
    expect([mp4('mp42'), mp4('iso5'), mp4('M4V '), mp4('M4A ')].map((b) => isMp4(b))).toEqual([true, true, true, false])
  })
})

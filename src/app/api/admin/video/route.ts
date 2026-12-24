/**
 * Unggah video katalog. Isi request adalah file MP4 apa adanya (bukan FormData), karena server action
 * dan proxy dibatasi 16 MB. Alamat ini dikecualikan di proxy.ts, jadi login diperiksa di sini.
 */
import { getSession } from '@/lib/session'
import { saveFile } from '@/infrastructure/storage/files'
import { isMp4, MAX_VIDEO_MB, MAX_VIDEO_SIZE, VIDEO_FORMAT_ERROR } from '@/lib/video-design'

const fail = (error: string, status: number) => Response.json({ success: false, error }, { status })

export async function POST(request: Request) {
  if ((await getSession())?.user?.role !== 'SUPER_ADMIN') return fail('Sesi admin sudah berakhir. Masuk lagi, lalu ulangi.', 401)

  const size = Number(request.headers.get('content-length'))
  if (!Number.isInteger(size) || size <= 0 || !request.body) return fail('File video tidak ditemukan.', 400)
  if (size > MAX_VIDEO_SIZE) return fail(`Ukuran video maksimal ${MAX_VIDEO_MB} MB.`, 413)

  try {
    // Ditulis langsung ke satu Buffer: file besar tidak pernah ada dua kali di memori
    const buffer = Buffer.allocUnsafe(size)
    let at = 0
    for await (const chunk of request.body as unknown as AsyncIterable<Uint8Array>) {
      if (at + chunk.length > size) return fail('File video tidak utuh. Coba unggah lagi.', 400)
      const checked = at >= 12
      buffer.set(chunk, at)
      at += chunk.length
      if (!checked && at >= 12 && !isMp4(buffer.subarray(0, 12))) return fail(VIDEO_FORMAT_ERROR, 415)
    }
    if (at !== size) return fail('File video tidak utuh. Coba unggah lagi.', 400)
    if (size < 12) return fail(VIDEO_FORMAT_ERROR, 415)

    const url = await saveFile(`video-${Date.now()}-${Math.round(Math.random() * 1e9)}.mp4`, buffer, 'video/mp4')
    return Response.json({ success: true, url })
  } catch (err) {
    console.error('[undangan-video] gagal mengunggah:', err)
    return fail('Video gagal diunggah. Coba lagi.', 500)
  }
}

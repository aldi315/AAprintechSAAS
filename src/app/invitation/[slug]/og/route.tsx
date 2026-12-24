/**
 * Gambar pratinjau tautan untuk undangan yang belum memakai foto sendiri: kartu berisi nama acara.
 */
import { ImageResponse } from 'next/og'
import { publicWeddingRepository } from '@/infrastructure/repositories/public-wedding.repository'
import { isExpired } from '@/lib/active-period'
import { displayNames, eventKindOf, joinNames } from '@/lib/event-kinds'

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const wedding = await publicWeddingRepository.findPublishedBySlug(slug)
  if (!wedding || isExpired(wedding)) return new Response('Undangan tidak ditemukan', { status: 404 })

  const kind = eventKindOf(wedding.template.name)
  const names = kind.single || !wedding.brideName.trim()
    ? joinNames(wedding.groomName, wedding.brideName)
    : displayNames(wedding.groomName, wedding.brideName)
  // "The Wedding of Andi & Sinta" → "The Wedding of" sebagai judul kecil
  const heading = kind.metaTitle(names).replace(names, '').trim() || 'Undangan'
  const date = wedding.events[0]?.startTime.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: wedding.timezone })

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#24170B' }}>
        <div style={{ position: 'absolute', top: 28, right: 28, bottom: 28, left: 28, display: 'flex', border: '2px solid #C9A24B' }} />
        {/* Isi dijaga di tengah: WhatsApp sering memotong gambar menjadi persegi */}
        <div style={{ width: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
          <div style={{ display: 'flex', fontSize: 34, color: '#E3C987' }}>{heading}</div>
          <div style={{ display: 'flex', justifyContent: 'center', margin: '26px 0', fontSize: names.length > 40 ? 46 : names.length > 16 ? 60 : 78, lineHeight: 1.15, color: '#FFF8E7' }}>
            {names.slice(0, 90)}
          </div>
          <div style={{ display: 'flex', width: 90, height: 3, background: '#C9A24B' }} />
          {date && <div style={{ display: 'flex', marginTop: 26, fontSize: 32, color: '#E3C987' }}>{date}</div>}
        </div>
      </div>
    ),
    { width: 1200, height: 630, headers: { 'Cache-Control': 'public, max-age=600' } },
  )
}

import { strFromU8, unzipSync } from 'fflate'
import { describe, expect, it } from 'vitest'
import { latinOnly, rsvpDate, rsvpToExcel, rsvpToPdf } from '@/lib/rsvp-export'

const row = (n: number, over = {}) => ({
  id: String(n), guestName: `Tamu ${n}`, attendance: 'ATTENDING', totalGuest: 2, message: 'Selamat & bahagia', weddingTitle: 'Andi & Sinta',
  weddingSlug: 'andi-sinta', timezone: 'Asia/Jakarta', createdAt: '2026-12-24T18:30:00.000Z', updatedAt: '2026-12-24T18:30:00.000Z', ...over,
})

describe('export RSVP', () => {
  it('Excel memuat semua baris, dan isian mirip rumus tetap teks', async () => {
    const file = await rsvpToExcel({ subtitle: 'Andi & Sinta', items: [row(1, { guestName: '=HYPERLINK("http://jahat")', message: 'Barakallah 🎉 بارك الله' }), row(2, { attendance: 'MAYBE' })] })
    const xml = Object.entries(unzipSync(new Uint8Array(file))).filter(([name]) => name.endsWith('.xml')).map(([, data]) => strFromU8(data)).join('')
    for (const text of ['Tamu 2', 'Mungkin', 'Hadir: 1 tamu (2 orang)', '🎉 بارك الله', '=HYPERLINK(']) expect(xml).toContain(text)
    expect(xml).not.toMatch(/<f[ >]/)
    expect(xml).not.toContain('Undangan<')
  })

  it('PDF jadi untuk daftar kosong, panjang, dan beberapa undangan', async () => {
    const pages = async (items: ReturnType<typeof row>[]) => {
      const file = await rsvpToPdf({ subtitle: 'Uji', items })
      expect(file.subarray(0, 5).toString()).toBe('%PDF-')
      return file.toString('latin1').match(/\/Type \/Page\b/g)?.length
    }
    expect(await pages([])).toBe(1)
    expect(await pages(Array.from({ length: 200 }, (_, i) => row(i, { message: '🎉', weddingSlug: `w${i % 2}` })))).toBeGreaterThan(5)
  })

  it('huruf di luar Latin dibuang dari PDF, tanggal mengikuti zona acara', () => {
    expect(latinOnly('Selamat 🎉 ya…\nSémoga “samawa” 👨‍👩‍👧')).toBe('Selamat ya…\nSémoga “samawa”')
    expect(rsvpDate('2026-12-24T18:30:00.000Z', 'Asia/Jakarta')).toBe('25 Des 2026')
  })
})

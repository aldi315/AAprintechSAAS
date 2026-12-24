/**
 * GET /dashboard/rsvp/export?format=xlsx|pdf&filter=…&search=…&weddingId=…
 * Mengunduh daftar RSVP sesuai saringan yang sedang dibuka.
 */
import { getRsvpsByReseller } from '@/application/queries/guest.queries'
import { requireReseller, weddingScope } from '@/lib/reseller-guard'
import { RSVP_FILTERS, rsvpToExcel, rsvpToPdf } from '@/lib/rsvp-export'

const MAX_ROWS = 10_000
const TYPES = {
  xlsx: { mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', build: rsvpToExcel },
  pdf: { mime: 'application/pdf', build: rsvpToPdf },
} as const

export async function GET(request: Request) {
  const ctx = await requireReseller()
  const params = new URL(request.url).searchParams
  const format = params.get('format') === 'pdf' ? 'pdf' : 'xlsx'
  const filter = RSVP_FILTERS.find((f) => f.key === params.get('filter')) ?? RSVP_FILTERS[0]
  const search = (params.get('search') ?? '').trim().slice(0, 100)

  const weddingId = params.get('weddingId')

  const { items } = await getRsvpsByReseller({ ...weddingScope(ctx), ...(weddingId ? { id: weddingId } : {}) }, filter.key, 1, MAX_ROWS, search)
  const slugs = [...new Set(items.map((r) => r.weddingSlug))]
  const subtitle = [
    slugs.length === 1 ? items[0].weddingTitle : slugs.length ? `${slugs.length} undangan` : '',
    filter.key === 'ALL' ? '' : `Status: ${filter.label}`,
    search && `Pencarian: ${search}`,
  ].filter(Boolean).join(', ')

  const { mime, build } = TYPES[format]
  const file = await build({ items, subtitle })
  const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' })
  return new Response(new Uint8Array(file), {
    headers: {
      'Content-Type': mime,
      'Content-Disposition': `attachment; filename="rsvp-${slugs.length === 1 ? `${slugs[0]}-` : ''}${today}.${format}"`,
      'Cache-Control': 'private, no-store',
    },
  })
}

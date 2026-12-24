/** APPLICATION LAYER — Filter Selfie milik pemesan */
import { cache } from 'react'
import { prisma } from '@/lib/prisma'
import { findFilter, type FilterSlug } from '@/lib/story-filters'

export interface FilterOrderRow { id: string; slug: string; design: FilterSlug; designName: string; names: string; eventDate: string; active: boolean }

const toRow = (o: { id: string; slug: string; design: string; names: string; eventDate: Date; active: boolean }): FilterOrderRow | null => {
  const design = findFilter(o.design)
  if (!design) return null
  return { id: o.id, slug: o.slug, design: design.slug, designName: design.name, names: o.names, eventDate: o.eventDate.toISOString().slice(0, 10), active: o.active }
}

export async function getFilterOrders(): Promise<FilterOrderRow[]> {
  const rows = await prisma.filterOrder.findMany({ orderBy: { createdAt: 'desc' } })
  return rows.map(toRow).filter((r) => r !== null)
}

export const getActiveFilterOrder = cache(async (slug: string) => {
  const row = await prisma.filterOrder.findFirst({ where: { slug, active: true } })
  return row && toRow(row)
})

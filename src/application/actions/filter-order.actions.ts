'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { requireSuperAdmin } from '@/lib/session'
import { logActivity } from '@/lib/activity'
import { templateSlug } from '@/lib/template-slug'
import { FilterOrderSchema, type FilterOrderInput } from '@/lib/story-filters'

type Result = { success: true } | { success: false; error: string }

const GONE = 'Filter ini sudah dihapus. Muat ulang halaman.'
const errorCode = (err: unknown) => (err as { code?: string }).code

/** Tanpa `id` = filter baru. Alamatnya dibuat sekali dari nama, lalu tetap, supaya QR yang sudah dicetak tidak mati. */
export async function saveFilterOrder(input: FilterOrderInput, id?: string): Promise<Result> {
  await requireSuperAdmin()
  const parsed = FilterOrderSchema.safeParse(input)
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message }
  const data = { ...parsed.data, eventDate: new Date(`${parsed.data.eventDate}T00:00:00Z`) }

  try {
    if (id) await prisma.filterOrder.update({ where: { id: String(id) }, data })
    else await create(data)
  } catch (err) {
    if (errorCode(err) === 'P2025') return { success: false, error: GONE }
    console.error('[filter] gagal menyimpan:', err)
    return { success: false, error: 'Filter gagal disimpan. Coba lagi.' }
  }
  await logActivity(id ? 'filter.updated' : 'filter.created', data.names)
  revalidatePath('/admin/filters')
  return { success: true }
}

/** raka-ayu, raka-ayu-2, raka-ayu-3 … */
async function create(data: { names: string; eventDate: Date; design: string; active: boolean }) {
  const base = templateSlug(data.names) || 'filter'
  for (let n = 1; ; n++) {
    try {
      return await prisma.filterOrder.create({ data: { ...data, slug: n === 1 ? base : `${base}-${n}` } })
    } catch (err) {
      if (errorCode(err) !== 'P2002' || n >= 50) throw err
    }
  }
}

export async function deleteFilterOrder(id: string): Promise<Result> {
  await requireSuperAdmin()
  const order = await prisma.filterOrder.findUnique({ where: { id: String(id) }, select: { names: true } })
  if (!order) return { success: false, error: GONE }
  await prisma.filterOrder.deleteMany({ where: { id: String(id) } })
  await logActivity('filter.deleted', order.names)
  revalidatePath('/admin/filters')
  return { success: true }
}

/** APPLICATION LAYER — Pesanan dari form publik (hanya untuk Super Admin). */
import { prisma } from '@/lib/prisma'
import { invitationPath } from '@/lib/wedding-meta'
import type { OrderData } from '@/lib/order-form'

export const ORDER_FILTERS = [
  { key: 'baru', label: 'Baru' },
  { key: 'dibuat', label: 'Sudah dibuat' },
  { key: 'semua', label: 'Semua' },
] as const
export type OrderFilter = (typeof ORDER_FILTERS)[number]['key']

export interface OrderListItem {
  id: string
  customerName: string
  whatsapp: string
  title: string
  data: OrderData
  createdAt: string
  /** null = belum dibuat, atau undangannya sudah dihapus */
  wedding: { id: string; path: string } | null
}

/** Pesanan yang belum punya undangan. Undangan yang dihapus membuat pesanannya kembali "Baru". */
const newOrders = async () => {
  const linked = await prisma.invitationOrder.findMany({ where: { weddingId: { not: null } }, select: { weddingId: true } })
  const alive = await prisma.wedding.findMany({ where: { id: { in: linked.map((o) => o.weddingId!) } }, select: { id: true } })
  return { OR: [{ weddingId: null }, { weddingId: { notIn: alive.map((w) => w.id) } }] }
}

export async function getOrders(filter: OrderFilter, search: string, page: number, perPage = 20) {
  const isNew = await newOrders()
  const digits = search.replace(/\D/g, '').replace(/^0/, '')
  const where = {
    AND: [
      filter === 'semua' ? {} : filter === 'baru' ? isNew : { NOT: isNew },
      search ? { OR: [
        { customerName: { contains: search, mode: 'insensitive' as const } },
        { title: { contains: search, mode: 'insensitive' as const } },
        ...(digits.length >= 4 ? [{ whatsapp: { contains: digits } }] : []),
      ] } : {},
    ],
  }
  const [rows, total, newCount] = await Promise.all([
    prisma.invitationOrder.findMany({ where, orderBy: { createdAt: 'desc' }, skip: (page - 1) * perPage, take: perPage }),
    prisma.invitationOrder.count({ where }),
    prisma.invitationOrder.count({ where: isNew }),
  ])
  const weddings = await prisma.wedding.findMany({
    where: { id: { in: rows.flatMap((o) => o.weddingId ?? []) } },
    select: { id: true, slug: true },
  })
  const items = rows.map((o): OrderListItem => {
    const wedding = weddings.find((w) => w.id === o.weddingId)
    return {
      id: o.id, customerName: o.customerName, whatsapp: o.whatsapp, title: o.title,
      data: o.data as unknown as OrderData,
      createdAt: o.createdAt.toISOString(),
      wedding: wedding ? { id: wedding.id, path: invitationPath(wedding.slug) } : null,
    }
  })
  return { items, total, totalPages: Math.ceil(total / perPage), newCount }
}

/** Untuk angka di sidebar: gangguan di sini tidak boleh menutup seluruh halaman admin */
export async function countNewOrders(): Promise<number> {
  try {
    return await prisma.invitationOrder.count({ where: await newOrders() })
  } catch (err) {
    console.error('[order] gagal menghitung pesanan:', err instanceof Error ? err.message : err)
    return 0
  }
}

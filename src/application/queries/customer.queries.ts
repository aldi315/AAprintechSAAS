/**
 * APPLICATION QUERIES — Pelanggan (user role MEMBER) milik sebuah tenant
 */
import { prisma } from '@/lib/prisma'

export interface CustomerListItem {
  id: string
  name: string
  email: string
  /** Nomor WhatsApp, format 62xxxxxxxxxx */
  phone: string | null
  weddingsCount: number
  createdAt: string
}

export async function getCustomersByTenant(tenantId: string): Promise<CustomerListItem[]> {
  const customers = await (prisma as any).user.findMany({
    where: { tenantId, role: 'MEMBER', deletedAt: null },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      createdAt: true,
      _count: { select: { customerWeddings: true } },
    },
  })

  return customers.map((c: any) => ({
    id: c.id,
    name: c.name,
    email: c.email,
    phone: c.phone ?? null,
    weddingsCount: c._count.customerWeddings,
    createdAt: c.createdAt.toISOString(),
  }))
}

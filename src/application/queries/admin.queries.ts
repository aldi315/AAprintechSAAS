/**
 * APPLICATION QUERIES — Admin Super Dashboard
 * Mengambil data global (cross-tenant) untuk keperluan SUPER_ADMIN.
 */
import { prisma } from '@/lib/prisma'
import path from 'path'
import { listFiles } from '@/infrastructure/storage/files'
import { TRANSFER_PROVIDER, type TransferPayload } from '@/lib/bank-transfer.shared'
import type { PendingTransfer } from '@/app/admin/invitations/_components/TransferReviewDialog'

export interface AdminSystemStats {
  resellerCount: number
  weddingCount: number
  rsvpCount: number
  activeSubscriptions: number
  totalRevenue: number
}

export async function getAdminSystemStats(): Promise<AdminSystemStats> {
  const [resellerCount, weddingCount, rsvpCount, subscriptions, payments] = await Promise.all([
    (prisma as any).reseller.count(),
    (prisma as any).wedding.count(),
    (prisma as any).rSVP.count(),
    (prisma as any).subscription.count({ where: { paymentStatus: 'PAID' } }),
    (prisma as any).payment.findMany({ where: { status: 'PAID' }, select: { amount: true } })
  ])

  const totalRevenue = payments.reduce((acc: number, p: any) => acc + Number(p.amount), 0)

  return {
    resellerCount,
    weddingCount,
    rsvpCount,
    activeSubscriptions: subscriptions,
    totalRevenue
  }
}

export async function getAllResellers() {
  return (prisma as any).reseller.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      owner: { select: { email: true, name: true, role: true } },
      _count: {
        select: { weddings: true, media: true, customers: true }
      }
    }
  })
}

export async function getAllPayments() {
  return (prisma as any).payment.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      reseller: { select: { businessName: true, owner: { select: { email: true } } } }
    },
    take: 100
  })
}

export async function getAllTemplates() {
  return (prisma as any).template.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      category: true
    }
  })
}

export async function getAllCategories() {
  return (prisma as any).templateCategory.findMany({
    orderBy: { name: 'asc' },
    include: {
      _count: {
        select: { templates: true }
      }
    }
  })
}

export async function getAllMedia() {
  return (prisma as any).media.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      reseller: { select: { businessName: true } }
    },
    take: 100
  })
}

export async function getGlobalActivityLogs() {
  return (prisma as any).activityLog.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      reseller: { select: { businessName: true } }
    },
    take: 100
  })
}

export async function getAllWeddings() {
  return (prisma as any).wedding.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      reseller: { select: { businessName: true, owner: { select: { role: true } } } },
      customer: { select: { name: true, email: true } },
      template: { select: { name: true } },
      _count: {
        select: { guests: true, rsvps: true }
      }
    }
  })
}

/** Bukti bayar bank yang menunggu diperiksa, dikelompokkan per undangan */
export async function getPendingTransfers(): Promise<Record<string, PendingTransfer>> {
  const rows = await (prisma as any).payment.findMany({
    where: { provider: TRANSFER_PROVIDER, status: 'PENDING' },
    orderBy: { createdAt: 'desc' },
    select: { id: true, amount: true, createdAt: true, payload: true },
  })
  const byWedding: Record<string, PendingTransfer> = {}
  for (const r of rows) {
    const p = r.payload as TransferPayload
    if (!p?.weddingId || byWedding[p.weddingId]) continue
    byWedding[p.weddingId] = {
      id: r.id,
      amount: Number(r.amount),
      createdAt: new Date(r.createdAt).toISOString(),
      method: p.method ?? 'bank',
      proofUrl: p.proofUrl,
      senderName: p.senderName,
      senderBank: p.senderBank,
      note: p.note,
      submittedBy: p.submittedBy ?? null,
    }
  }
  return byWedding
}

export async function getWeddingDetails(id: string) {
  return (prisma as any).wedding.findUnique({
    where: { id },
    include: {
      reseller: { select: { businessName: true } },
      template: { select: { name: true } }
    }
  })
}

export async function getWeddingGuests(weddingId: string) {
  return (prisma as any).invitationGuest.findMany({
    where: { weddingId },
    orderBy: { createdAt: 'desc' }
  })
}

export async function getWeddingRSVPs(weddingId: string) {
  return (prisma as any).rSVP.findMany({
    where: { weddingId },
    orderBy: { createdAt: 'desc' },
    include: {
      guest: { select: { guestName: true, guestCode: true } }
    }
  })
}

export async function getAllUsers() {
  return (prisma as any).user.findMany({
    orderBy: { createdAt: 'desc' },
    // Hasilnya dikirim ke browser: hash password tidak boleh ikut
    omit: { password: true },
    include: {
      tenant: { select: { businessName: true } },
      ownedResellers: { where: { deletedAt: null }, select: { businessName: true }, take: 1, orderBy: { createdAt: 'asc' } },
      _count: {
        select: { ownedResellers: true, customerWeddings: true }
      }
    }
  })
}

/** Tenant reseller (bukan milik Super Admin) untuk pilihan "Milik" pelanggan */
export async function getResellerTenantOptions(): Promise<{ id: string; businessName: string }[]> {
  return (prisma as any).reseller.findMany({
    where: { deletedAt: null, owner: { role: 'RESELLER' } },
    orderBy: { businessName: 'asc' },
    select: { id: true, businessName: true },
  })
}

export async function getLocalUploadsAsMedia() {
  try {
    const files = await listFiles()

    return files.map(({ name: filename, url, size, modified }) => {
        let ext = path.extname(filename).toLowerCase()
        let fileType = 'application/octet-stream'
        if (['.jpg', '.jpeg'].includes(ext)) fileType = 'image/jpeg'
        if (ext === '.png') fileType = 'image/png'
        if (ext === '.webp') fileType = 'image/webp'
        
        return {
          id: `local-${filename}`,
          resellerId: 'system',
          weddingId: null,
          provider: 'local',
          fileUrl: url,
          fileType: fileType,
          size,
          createdAt: modified,
          reseller: { businessName: 'System (Local)' }
        }
    })
  } catch (error) {
    console.error('Error reading local uploads:', error)
    return []
  }
}

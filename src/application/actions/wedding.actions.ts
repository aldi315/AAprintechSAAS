'use server'

import { requireSuperAdmin } from '@/lib/session'
import { lockWedding, settleCommission } from '@/lib/commission'
import { recordManualPayment } from '@/lib/manual-payment'
import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { logActivity, logWeddingActivity, weddingNames } from '@/lib/activity'
import { EXTEND_MONTHS, activeLabel, activeUntil, extendFrom } from '@/lib/active-period'

export async function createWedding(data: {
  resellerId: string
  templateId: string
  slug: string
  brideName: string
  groomName: string
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
}) {
  await requireSuperAdmin()
  try {
    const template = await prisma.template.findUnique({ where: { id: data.templateId } })
    const customConfig = template?.themeConfig ?? undefined

    const wedding = await prisma.wedding.create({
      data: {
        resellerId: data.resellerId,
        templateId: data.templateId,
        slug: data.slug,
        brideName: data.brideName,
        groomName: data.groomName,
        status: data.status,
        publishedAt: data.status === 'PUBLISHED' ? new Date() : null,
        customConfig: customConfig as any
      }
    })
    
    await logWeddingActivity('wedding.created', wedding.id, `Template ${template?.name ?? '-'}`)
    revalidatePath('/admin/invitations')
    return { success: true, data: wedding }
  } catch (error: any) {
    console.error('Error creating wedding:', error)
    return { success: false, error: error.message || 'Failed to create wedding' }
  }
}

export async function updateWedding(id: string, data: {
  resellerId: string
  templateId: string
  slug: string
  brideName: string
  groomName: string
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
}) {
  await requireSuperAdmin()
  try {
    const existing = await prisma.wedding.findUnique({ where: { id } })
    let customConfigToSave = undefined
    let shouldUpdateConfig = false
    
    if (existing && existing.templateId !== data.templateId) {
      const template = await prisma.template.findUnique({ where: { id: data.templateId } })
      customConfigToSave = template?.themeConfig ?? undefined
      shouldUpdateConfig = true
    }

    const wedding = await prisma.wedding.update({
      where: { id },
      data: {
        resellerId: data.resellerId,
        templateId: data.templateId,
        slug: data.slug,
        brideName: data.brideName,
        groomName: data.groomName,
        status: data.status,
        ...(data.status === 'PUBLISHED' && !existing?.publishedAt ? { publishedAt: new Date() } : {}),
        ...(shouldUpdateConfig ? { customConfig: customConfigToSave as any } : {})
      }
    })
    
    await logWeddingActivity('wedding.updated', id)
    revalidatePath('/admin/invitations')
    return { success: true, data: wedding }
  } catch (error: any) {
    console.error('Error updating wedding:', error)
    return { success: false, error: error.message || 'Failed to update wedding' }
  }
}

export async function deleteWedding(id: string) {
  await requireSuperAdmin()
  try {
    const names = await weddingNames(id)
    await prisma.wedding.delete({
      where: { id }
    })
    
    await logActivity('wedding.deleted', names)
    revalidatePath('/admin/invitations')
    return { success: true }
  } catch (error: any) {
    console.error('Error deleting wedding:', error)
    return { success: false, error: error.message || 'Failed to delete wedding' }
  }
}

/** Hapus beberapa undangan sekaligus (Super Admin). */
export async function deleteWeddings(ids: string[]) {
  await requireSuperAdmin()
  const unique = [...new Set(ids)].filter((id) => typeof id === 'string' && id.length > 0)
  if (unique.length === 0) return { success: false, error: 'Tidak ada undangan yang dipilih.', count: 0 }
  if (unique.length > 500) return { success: false, error: 'Maksimal 500 undangan sekali hapus.', count: 0 }
  try {
    const names = await weddingNames(unique)
    const { count } = await prisma.wedding.deleteMany({ where: { id: { in: unique } } })
    if (count) await logActivity('wedding.deleted', names)
    revalidatePath('/admin/invitations')
    return { success: true, count }
  } catch (error) {
    console.error('Error deleting weddings:', error)
    return { success: false, error: 'Undangan gagal dihapus.', count: 0 }
  }
}

export async function saveWeddingDesign(id: string, customConfig: any) {
  await requireSuperAdmin()
  try {
    const wedding = await prisma.wedding.update({
      where: { id },
      data: {
        customConfig
      }
    })
    await logWeddingActivity('wedding.design', id)
    
    revalidatePath(`/admin/invitations/${id}/design`)
    revalidatePath('/admin/invitations')
    
    return { success: true, data: wedding }
  } catch (error: any) {
    console.error('Error saving wedding design:', error)
    return { success: false, error: error.message || 'Failed to save design' }
  }
}

export async function updateWeddingStatus(id: string, status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED') {
  await requireSuperAdmin()
  try {
    const wedding = await prisma.wedding.update({
      where: { id },
      data: { status }
    })
    await logWeddingActivity(({ PUBLISHED: 'wedding.published', DRAFT: 'wedding.unpublished', ARCHIVED: 'wedding.archived' } as const)[status], id)
    // Masa aktif dihitung sejak terbit pertama; terbit ulang tidak memperpanjangnya
    if (status === 'PUBLISHED' && !wedding.publishedAt) {
      await prisma.wedding.update({ where: { id }, data: { publishedAt: new Date() } })
    }
    
    revalidatePath(`/admin/invitations/${id}/design`)
    revalidatePath('/admin/invitations')
    
    return { success: true, data: wedding }
  } catch (error: any) {
    console.error('Error updating wedding status:', error)
    return { success: false, error: error.message || 'Failed to update status' }
  }
}

/**
 * Perpanjang masa aktif undangan; months null membatalkan perpanjangan.
 * `previous` = nilai yang dilihat admin, supaya klik ganda atau dua admin bersamaan tidak memperpanjang dua kali.
 */
export async function extendWedding(id: string, months: number | null, previous: string | null): Promise<{ success: true; until: string } | { success: false; error: string }> {
  await requireSuperAdmin()
  if (months !== null && !EXTEND_MONTHS.some((m) => m === months)) return { success: false, error: 'Pilih lama perpanjangan.' }
  const wedding = await prisma.wedding.findFirst({
    where: { id },
    select: { price: true, publishedAt: true, extendedUntil: true, events: { select: { startTime: true, endTime: true } } },
  })
  if (!wedding) return { success: false, error: 'Undangan tidak ditemukan.' }
  const current = activeUntil(wedding)
  if (!current) return { success: false, error: 'Undangan ini tidak memiliki batas masa aktif.' }

  const extendedUntil = months === null ? null : extendFrom(current, months)
  const { count } = await prisma.wedding.updateMany({ where: { id, extendedUntil: previous ? new Date(previous) : null }, data: { extendedUntil } })
  if (!count) return { success: false, error: 'Masa aktifnya baru saja diubah. Periksa tanggal terbarunya, lalu coba lagi.' }

  const until = activeUntil({ ...wedding, extendedUntil })!
  await logWeddingActivity('wedding.extended', id, activeLabel(until))
  revalidatePath('/admin/invitations')
  revalidatePath('/dashboard/weddings')
  return { success: true, until: until.toISOString() }
}

/**
 * Konfirmasi pembayaran manual oleh admin; uangnya ikut dicatat di Payment supaya masuk hitungan pendapatan.
 * paid=false membatalkan konfirmasi; undangan yang sudah terbit tidak ditarik otomatis.
 */
export async function setWeddingPaid(id: string, paid: boolean) {
  await requireSuperAdmin()
  try {
    const changed = await prisma.$transaction(async (tx) => {
      await lockWedding(tx, id)
      // Syarat status lama: klik ganda atau dua admin bersamaan tidak mencatat uang dua kali
      const { count } = await tx.wedding.updateMany({
        where: { id, paidAt: paid ? null : { not: null } },
        data: { paidAt: paid ? new Date() : null },
      })
      // Fitur yang ditambah setelah undangannya lunas ditandai tersendiri; yang diberikan gratis tidak ikut dibatalkan
      const features = await tx.weddingFeature.updateMany({
        where: { weddingId: id, ...(paid ? { paidAt: null } : { paidAt: { not: null }, price: { gt: 0 } }) },
        data: { paidAt: paid ? new Date() : null },
      })
      if (count + features.count === 0) return false
      const wedding = await tx.wedding.findUniqueOrThrow({ where: { id }, select: { id: true, resellerId: true, price: true } })
      await recordManualPayment(tx, wedding, paid)
      await settleCommission(tx, id)
      return true
    })
    if (!changed) return { success: true }
    await logWeddingActivity(paid ? 'payment.marked-paid' : 'payment.marked-unpaid', id)
    revalidatePath('/admin', 'layout')
    revalidatePath(`/dashboard/weddings/${id}/bayar`)
    return { success: true }
  } catch (error: any) {
    console.error('Error updating payment status:', error)
    return { success: false, error: 'Status pembayaran gagal diubah.' }
  }
}

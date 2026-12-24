'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { requireSuperAdmin } from '@/lib/session'
import { templateSlug } from '@/lib/template-slug'
import { logActivity } from '@/lib/activity'

/** Nama template menjadi alamat /preview/<slug>, jadi slug-nya harus unik dan tidak kosong. */
async function nameConflict(name: string, exceptId?: string): Promise<string | null> {
  const slug = templateSlug(name)
  if (!slug) return 'Nama template harus mengandung huruf atau angka.'
  const others = await prisma.template.findMany({ select: { id: true, name: true } })
  const clash = others.find((t) => t.id !== exceptId && templateSlug(t.name) === slug)
  return clash ? `Nama terlalu mirip dengan template "${clash.name}" (alamat /preview/${slug} sudah dipakai).` : null
}

export async function createTemplate(data: {
  name: string
  categoryId: string
  previewImage: string
  price: number
  resellerPrice?: number
  active: boolean
}) {
  await requireSuperAdmin()
  const conflict = await nameConflict(data.name)
  if (conflict) return { success: false, error: conflict }
  try {
    const template = await prisma.template.create({
      data: {
        name: data.name,
        categoryId: data.categoryId,
        previewImage: data.previewImage || null,
        price: data.price || 0,
        resellerPrice: data.resellerPrice || 0,
        active: data.active,
        themeConfig: {} // Default empty JSON for now
      }
    })
    await logActivity('template.created', template.name)
    
    revalidatePath('/admin/templates')
    return { success: true, data: template }
  } catch (error: any) {
    console.error('Error creating template:', error)
    return { success: false, error: error.message || 'Failed to create template' }
  }
}

export async function updateTemplate(id: string, data: {
  name: string
  categoryId: string
  previewImage: string
  price: number
  resellerPrice?: number
  active: boolean
}) {
  await requireSuperAdmin()
  const conflict = await nameConflict(data.name, id)
  if (conflict) return { success: false, error: conflict }
  try {
    const template = await prisma.template.update({
      where: { id },
      data: {
        name: data.name,
        categoryId: data.categoryId,
        previewImage: data.previewImage || null,
        price: data.price || 0,
        resellerPrice: data.resellerPrice || 0,
        active: data.active
      }
    })
    await logActivity('template.updated', template.name)
    
    revalidatePath('/admin/templates')
    return { success: true, data: template }
  } catch (error: any) {
    console.error('Error updating template:', error)
    return { success: false, error: error.message || 'Failed to update template' }
  }
}

export async function deleteTemplate(id: string) {
  await requireSuperAdmin()
  try {
    const template = await prisma.template.delete({
      where: { id }
    })
    await logActivity('template.deleted', template.name)
    
    revalidatePath('/admin/templates')
    return { success: true }
  } catch (error: any) {
    console.error('Error deleting template:', error)
    if (error.code === 'P2003') {
      return { success: false, error: 'Gagal menghapus: Template ini sedang digunakan oleh data Undangan.' }
    }
    return { success: false, error: error.message || 'Failed to delete template' }
  }
}

export async function saveTemplateDesign(id: string, themeConfig: any) {
  await requireSuperAdmin()
  try {
    const template = await prisma.template.update({
      where: { id },
      data: { themeConfig }
    })
    await logActivity('template.updated', `${template.name} · Desain`)
    
    revalidatePath(`/admin/templates/${id}/design`)
    revalidatePath('/admin/templates')
    return { success: true, data: template }
  } catch (error: any) {
    console.error('Error saving template design:', error)
    return { success: false, error: error.message || 'Failed to save template design' }
  }
}

const MAX_PRICE = 100_000_000

/**
 * Ubah harga beberapa template sekaligus. Field yang tidak diisi (undefined) tidak diubah.
 */
export async function bulkUpdateTemplatePrices(ids: string[], prices: { price?: number; resellerPrice?: number }) {
  await requireSuperAdmin()
  const unique = [...new Set(ids)].filter((id) => typeof id === 'string' && id.length > 0)
  if (unique.length === 0) return { success: false, error: 'Tidak ada template yang dipilih.', count: 0 }

  const data: { price?: number; resellerPrice?: number } = {}
  for (const key of ['price', 'resellerPrice'] as const) {
    const v = prices[key]
    if (v === undefined) continue
    if (!Number.isInteger(v) || v < 0 || v > MAX_PRICE) {
      return { success: false, error: 'Harga harus angka bulat antara 0 dan 100.000.000.', count: 0 }
    }
    data[key] = v
  }
  if (Object.keys(data).length === 0) return { success: false, error: 'Isi minimal satu harga.', count: 0 }

  try {
    const { count } = await prisma.template.updateMany({ where: { id: { in: unique } }, data })
    await logActivity('template.updated', `Harga ${count} template`)
    revalidatePath('/admin/templates')
    return { success: true, count }
  } catch (error) {
    console.error('Error bulk updating template prices:', error)
    return { success: false, error: 'Harga gagal disimpan.', count: 0 }
  }
}

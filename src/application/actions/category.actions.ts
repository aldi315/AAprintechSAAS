'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { requireSuperAdmin } from '@/lib/session'
import { logActivity } from '@/lib/activity'

/** "Tema Adat" → "tema-adat" */
function toSlug(name: string) {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

/** Slug dari form dipakai bila diisi, selain itu dibuat dari nama */
function categoryData(name: string, slug?: string) {
  const trimmed = name.trim()
  if (trimmed.length < 2) throw new Error('Nama kategori minimal 2 karakter.')
  const finalSlug = toSlug(slug?.trim() || trimmed)
  if (!finalSlug) throw new Error('Slug kategori tidak valid.')
  return { name: trimmed, slug: finalSlug }
}

function friendlyError(error: any, fallback: string) {
  if (error?.code === 'P2002') return 'Kategori dengan nama ini sudah ada.'
  return error?.message || fallback
}

export async function createCategory(name: string, slug?: string) {
  await requireSuperAdmin()
  try {
    const category = await prisma.templateCategory.create({
      data: categoryData(name, slug),
    })
    await logActivity('settings.updated', `Kategori template ${category.name} dibuat`)
    revalidatePath('/admin/templates')
    revalidatePath('/admin/templates/categories')
    return { success: true, data: category }
  } catch (error: any) {
    console.error('Error creating category:', error)
    return { success: false, error: friendlyError(error, 'Gagal membuat kategori') }
  }
}

export async function updateCategory(id: string, name: string, slug?: string) {
  await requireSuperAdmin()
  try {
    const category = await prisma.templateCategory.update({
      where: { id },
      data: categoryData(name, slug),
    })
    await logActivity('settings.updated', `Kategori template ${category.name} diubah`)
    revalidatePath('/admin/templates')
    revalidatePath('/admin/templates/categories')
    return { success: true, data: category }
  } catch (error: any) {
    console.error('Error updating category:', error)
    return { success: false, error: friendlyError(error, 'Gagal memperbarui kategori') }
  }
}

export async function deleteCategory(id: string) {
  await requireSuperAdmin()
  try {
    const category = await prisma.templateCategory.delete({
      where: { id }
    })
    await logActivity('settings.updated', `Kategori template ${category.name} dihapus`)
    revalidatePath('/admin/templates')
    revalidatePath('/admin/templates/categories')
    return { success: true }
  } catch (error: any) {
    console.error('Error deleting category:', error)
    return { success: false, error: error.message || 'Failed to delete category (Pastikan tidak ada template yang terhubung)' }
  }
}

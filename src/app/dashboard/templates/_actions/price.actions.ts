'use server'
/** Server Actions — harga jual template milik reseller. Harga publik dan harga reseller dari admin tidak pernah diubah di sini. */
import { revalidatePath } from 'next/cache'
import { isPlatformTenant } from '@/application/queries/wedding.queries'
import { logActivity } from '@/lib/activity'
import { prisma } from '@/lib/prisma'
import { requireTenantManager } from '@/lib/reseller-guard'

const MAX_PRICE = 100_000_000
const rupiah = (n: number) => `Rp ${n.toLocaleString('id-ID')}`

/** price null = hapus harga jual sendiri, kembali ke harga publik */
export async function saveSellPricesAction(templateIds: string[], price: number | null): Promise<{ success: true; count: number } | { success: false; error: string }> {
  const ctx = await requireTenantManager()
  if (ctx.role !== 'RESELLER' || await isPlatformTenant(ctx.resellerId)) {
    return { success: false, error: 'Harga AA Printech diatur di menu Template pada halaman admin.' }
  }
  const ids = Array.isArray(templateIds) ? [...new Set(templateIds)].filter((id) => typeof id === 'string' && id) : []
  if (!ids.length || ids.length > 1000) return { success: false, error: 'Pilih template dulu.' }
  if (price !== null && (!Number.isInteger(price) || price < 0 || price > MAX_PRICE)) {
    return { success: false, error: 'Harga harus angka bulat antara 0 dan 100.000.000.' }
  }

  const templates = await prisma.template.findMany({ where: { id: { in: ids }, active: true }, select: { id: true, name: true, resellerPrice: true } })
  if (templates.length !== ids.length) return { success: false, error: 'Ada template yang sudah tidak tersedia. Muat ulang halaman, lalu coba lagi.' }

  if (price !== null) {
    const below = templates.filter((t) => t.resellerPrice > price).sort((a, b) => b.resellerPrice - a.resellerPrice)
    if (below.length) {
      const [top] = below
      return {
        success: false,
        error: below.length === 1
          ? `Harga jual ${top.name} minimal ${rupiah(top.resellerPrice)}, yaitu harga Anda ke AA Printech.`
          : `${below.length} template yang dipilih punya harga reseller lebih tinggi dari ini. Isi minimal ${rupiah(top.resellerPrice)}, atau pilih lebih sedikit template.`,
      }
    }
  }

  try {
    const owner = { resellerId: ctx.resellerId }
    await prisma.$transaction([
      prisma.resellerTemplatePrice.deleteMany({ where: { ...owner, templateId: { in: ids } } }),
      ...(price === null ? [] : [prisma.resellerTemplatePrice.createMany({ data: ids.map((templateId) => ({ ...owner, templateId, price })) })]),
    ])
  } catch (err) {
    console.error('[saveSellPricesAction]', err)
    return { success: false, error: 'Harga gagal disimpan. Coba lagi.' }
  }

  const what = ids.length === 1 ? templates[0].name : `${ids.length} template`
  await logActivity('store.updated', price === null ? `Harga jual ${what} kembali ke harga publik` : `Harga jual ${what} menjadi ${rupiah(price)}`)
  revalidatePath('/dashboard', 'layout')
  revalidatePath(`/${ctx.resellerSlug}`)
  return { success: true, count: ids.length }
}

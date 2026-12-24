/**
 * Tiga harga per template:
 * - publik (Template.price)            : diatur admin
 * - reseller (Template.resellerPrice)  : diatur admin, bagian AA Printech dari setiap undangan
 * - jual (ResellerTemplatePrice.price) : diatur tiap reseller, tampil di tokonya dan dibayar pelanggan ke AA Printech;
 *                                        selisihnya dengan harga reseller menjadi komisi
 */
import { prisma } from '@/lib/prisma'

/** Tanpa harga jual sendiri, pelanggan reseller memakai harga publik. */
export function sellPrice(template: { price: number; resellerPrice: number }, own?: number): number {
  // Admin bisa menaikkan harga reseller setelah harga jual disimpan: jangan menjual di bawah modal
  return Math.max(own ?? template.price, template.resellerPrice)
}

/** Harga jual milik satu reseller: templateId → harga */
export async function getOwnPrices(resellerId: string, templateId?: string): Promise<Map<string, number>> {
  const rows = await prisma.resellerTemplatePrice.findMany({
    where: { resellerId, ...(templateId ? { templateId } : {}) },
    select: { templateId: true, price: true },
  })
  return new Map(rows.map((r) => [r.templateId, r.price]))
}

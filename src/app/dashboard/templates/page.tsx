import { getResellerPercent } from '@/lib/features'
import { requireReseller } from '@/lib/reseller-guard'
import { getTemplateOptions, isPlatformTenant } from '@/application/queries/wedding.queries'
import { getOwnPrices, sellPrice } from '@/lib/reseller-price'
import { prisma } from '@/lib/prisma'
import { TemplateGallery, type GalleryTemplate } from './TemplateGallery'

/** Harga jual hanya untuk reseller: pelanggan tidak boleh melihat harga modalnya */
async function getPricing(resellerId: string) {
  const [templates, own] = await Promise.all([
    prisma.template.findMany({ where: { active: true }, select: { id: true, price: true, resellerPrice: true } }),
    getOwnPrices(resellerId),
  ])
  return new Map(templates.map((t) => [t.id, { public: t.price, own: own.get(t.id) ?? null, sell: sellPrice(t, own.get(t.id)) }]))
}

export default async function TemplatesPage() {
  const ctx = await requireReseller()
  const canPrice = ctx.role === 'RESELLER' && !(await isPlatformTenant(ctx.resellerId))
  const [templates, pricing, percent] = await Promise.all([
    getTemplateOptions(ctx.resellerId, ctx),
    canPrice ? getPricing(ctx.resellerId) : null,
    canPrice ? getResellerPercent() : 0,
  ])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Template Galeri</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {canPrice
            ? `${templates.length} desain tema undangan. Tentukan harga jual Anda; selisihnya dengan harga reseller menjadi komisi.${percent > 0 ? ` Dari fitur tambahan (QR Check-in, Filter Selfie), Anda mendapat ${percent}% harganya.` : ''}`
            : `${templates.length} desain tema undangan. Lihat contohnya, lalu pakai untuk undangan baru.`}
        </p>
      </div>
      <TemplateGallery
        templates={templates.map((t): GalleryTemplate => ({
          id: t.id,
          name: t.name,
          price: t.price ?? 0,
          previewImage: t.previewImage ?? null,
          category: t.category?.name ?? 'Lainnya',
          pricing: pricing?.get(t.id),
        }))}
      />
    </div>
  )
}
